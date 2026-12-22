"""Cari URL YouTube resmi untuk tiap lagu di tracks.csv dari channel NCS.

Untuk setiap baris (artist, title) di tracks.csv, skrip mencari di dalam channel
resmi NoCopyrightSounds (channel_id UC_aEa8K-EOJ3D6gOs7HcyNg) dan memilih video
dengan judul paling cocok. URL yang sudah ada diganti kalau ketemu video resmi.

Jalankan:
    python scripts/find_official_urls.py            # cari, perbarui CSV + songs.json
    python scripts/find_official_urls.py --dry-run  # hanya laporkan hasilnya
    python scripts/find_official_urls.py --only-empty  # isi baris yang URL-nya kosong saja

Butuh: pip install -U yt-dlp
"""

import argparse
import csv
import difflib
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path
from urllib.parse import quote

from yt_dlp import YoutubeDL

from update_tracks import get_video_id

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = ROOT / "tracks.csv"
OUTPUT = ROOT / "src" / "lib" / "songs.json"

# Channel resmi NoCopyrightSounds (bukan cocok-cocokan nama).
NCS_CHANNEL_ID = "UC_aEa8K-EOJ3D6gOs7HcyNg"
CHANNEL_SEARCH = "https://www.youtube.com/@NoCopyrightSounds/search?query={}"
YDL_OPTS = {"quiet": True, "no_warnings": True, "extract_flat": True, "skip_download": True}

# Ambang kemiripan judul (0-1) agar tidak asal comot lagu lain dari artis sama.
MIN_SCORE = 0.86


def norm(text: str) -> str:
    """Normalisasi untuk membandingkan judul: huruf kecil, tanpa feat./tanda baca."""
    t = text.lower().replace("’", "'").replace("&", " and ")
    # Buang keterangan feat/ft di dalam atau di akhir judul.
    t = re.sub(r"\(?\b(?:feat|ft|featuring)\.?\s+[^)|]*\)?", " ", t)
    t = re.sub(r"\b(?:remix|bootleg|cover)\b.*$", " ", t)
    t = re.sub(r"[^a-z0-9]+", " ", t)
    return " ".join(t.split())


def clean_title(title: str) -> str:
    """Ambil bagian 'Artis - Judul' dari judul YouTube format NCS."""
    t = re.split(r"\s*\|\s*", title, maxsplit=1)[0]
    t = re.sub(r"\s*\[[^\]]*\]\s*$", "", t)
    return t.strip()


def score(artist: str, title: str, video_title: str) -> float:
    """0-1: kemiripan 'artis - judul' yang dicari dengan judul video (tanpa genre)."""
    wanted = norm(f"{artist} - {title}")
    candidate = norm(clean_title(video_title))
    if not candidate:
        return 0.0
    if wanted == candidate:
        return 1.0
    ratio = difflib.SequenceMatcher(None, wanted, candidate).ratio()
    # Judul yang memuat judul lengkap yang dicari (mis. ada tambahan di akhir).
    if wanted in candidate or candidate in wanted:
        ratio = max(ratio, 0.95)
    return ratio


def search_entries(ydl: YoutubeDL, url: str) -> list[dict]:
    try:
        info = ydl.extract_info(url, download=False)
    except Exception:  # noqa: BLE001
        return []
    return [e for e in (info.get("entries") or []) if e and e.get("id")]


def find_official(ydl: YoutubeDL, artist: str, title: str) -> tuple[dict | None, str]:
    query = f"{artist} {title}"
    # Gabungkan pencarian di dalam channel + pencarian YouTube biasa.
    raw = search_entries(ydl, CHANNEL_SEARCH.format(quote(query))) + search_entries(
        ydl, f"ytsearch15:{query} NCS Release"
    )
    seen: set[str] = set()
    candidates: list[dict] = []
    for entry in raw:
        video_id = str(entry.get("id") or "")
        if entry.get("channel_id") != NCS_CHANNEL_ID or video_id in seen:
            continue
        seen.add(video_id)
        candidates.append(entry)
    if not candidates:
        return None, "tidak ada di channel resmi"

    best = max(candidates, key=lambda e: score(artist, title, str(e.get("title") or "")))
    best_score = score(artist, title, str(best.get("title") or ""))
    if best_score < MIN_SCORE:
        return None, f"judul resmi tidak cocok (skor {best_score:.2f}: {best.get('title')})"
    return best, f"cocok {best_score:.2f}"


def channel_of(video_url: str) -> str:
    """Nama channel pengunggah via oEmbed (cepat). - kalau gagal."""
    video_id = video_url.rsplit("/", 1)[-1].split("?")[0]
    api = "https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote(
        f"https://www.youtube.com/watch?v={video_id}", safe=""
    )
    try:
        request = urllib.request.Request(api, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(request, timeout=15) as response:
            data = json.load(response)
        return str(data.get("author_name") or "-")
    except Exception:  # noqa: BLE001
        return "-"


def main() -> int:
    parser = argparse.ArgumentParser(description="Cari URL resmi NCS untuk daftar di tracks.csv")
    parser.add_argument("--dry-run", action="store_true", help="jangan menulis file apa pun")
    parser.add_argument("--only-empty", action="store_true", help="hanya proses baris tanpa URL")
    parser.add_argument("--input", type=Path, default=CSV_PATH, help="path CSV (default: tracks.csv)")
    args = parser.parse_args()

    input_path = args.input if args.input.is_absolute() else Path.cwd() / args.input
    try:
        with input_path.open(encoding="utf-8-sig", newline="") as file:
            rows = list(csv.DictReader(file))
    except OSError as exc:
        print(f"Gagal membaca {input_path}: {exc}", file=sys.stderr)
        return 1

    updated = 0
    missing: list[str] = []
    with YoutubeDL(YDL_OPTS) as ydl:
        for index, row in enumerate(rows, start=2):
            artist = (row.get("artist") or "").strip()
            title = (row.get("title") or "").strip()
            old_url = (row.get("url") or "").strip()
            label = f"{artist} - {title}"
            if not artist or not title:
                print(f"Baris {index}: artist/title kosong, dilewati", file=sys.stderr)
                continue
            if args.only_empty and old_url:
                print(f"= {label}: sudah ada URL, dilewati")
                continue

            video, reason = find_official(ydl, artist, title)
            if video:
                new_url = f"https://youtu.be/{video['id']}"
                if new_url != old_url:
                    row["url"] = new_url
                    updated += 1
                    mark = "+"
                else:
                    mark = "="
                row["source"] = "ncs"
                print(f"{mark} {label} -> {new_url} ({reason}) | {video.get('title')}")
            else:
                channel = channel_of(old_url) if old_url else "-"
                official = channel == "NoCopyrightSounds"
                row["source"] = "ncs" if official else "artist"
                warn = "" if official else f" [bukan channel resmi: {channel}]"
                print(
                    f"! {label}: {reason}; URL lama dipertahankan ({old_url or '-'}){warn}"
                )
                missing.append(label + warn)
            time.sleep(0.25)

    if args.dry_run:
        print(f"\nDry-run: {updated} URL akan diperbarui, {len(missing)} tanpa video resmi.")
        return 0

    fields = ["artist", "title", "url", "source"]
    with input_path.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=fields)
        writer.writeheader()
        for row in rows:
            writer.writerow({k: (row.get(k) or "").strip() for k in fields})

    tracks = []
    for row in rows:
        artist = (row.get("artist") or "").strip()
        title = (row.get("title") or "").strip()
        url = (row.get("url") or "").strip()
        if not artist or not title or not url:
            continue
        track = {"artist": artist, "title": title, "id": get_video_id(url)}
        source = (row.get("source") or "").strip().lower()
        if source in {"ncs", "artist"}:
            track["source"] = source
        tracks.append(track)
    OUTPUT.write_text(json.dumps(tracks, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\n{updated} URL diperbarui di {input_path}; {len(tracks)} lagu ditulis ke {OUTPUT}")
    if missing:
        print(f"Tanpa upload resmi ({len(missing)}): " + ", ".join(missing))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Build src/lib/songs.json from a simple CSV of YouTube tracks.

Usage:
    python scripts/update_tracks.py
    python scripts/update_tracks.py path/to/tracks.csv

CSV columns: artist,title,url (wajib) dan source (opsional: ncs | artist).
Kolom url boleh berisi URL YouTube atau ID video 11 karakter.
Tidak butuh package pihak ketiga maupun jaringan.
"""

import argparse
import csv
import json
import re
import sys
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_INPUT = ROOT / "tracks.csv"
OUTPUT = ROOT / "src" / "lib" / "songs.json"
M3U_OUTPUT = ROOT / "static" / "playlist.m3u"
VIDEO_ID = re.compile(r"^[A-Za-z0-9_-]{11}$")


def format_m3u(tracks: list[dict[str, str]]) -> str:
    """Format daftar lagu menjadi playlist Extended M3U dengan tautan YouTube."""
    lines = ["#EXTM3U", "#PLAYLIST:Pemutar 40 Lagu NCS"]
    for track in tracks:
        lines.append(f"#EXTINF:-1,{track['artist']} - {track['title']}")
        lines.append(f"https://www.youtube.com/watch?v={track['id']}")
    return "\n".join(lines) + "\n"


def get_video_id(value: str) -> str:
    value = value.strip()
    if VIDEO_ID.fullmatch(value):
        return value

    parsed = urlparse(value if "://" in value else f"https://{value}")
    host = parsed.netloc.lower().split(":", 1)[0]
    if host in {"youtu.be", "www.youtu.be"}:
        candidate = parsed.path.strip("/").split("/")[0]
    elif host.endswith("youtube.com"):
        if parsed.path == "/watch":
            candidate = parse_qs(parsed.query).get("v", [""])[0]
        else:
            parts = parsed.path.strip("/").split("/")
            candidate = parts[1] if len(parts) > 1 and parts[0] in {"embed", "shorts", "live"} else ""
    else:
        candidate = ""

    if not VIDEO_ID.fullmatch(candidate):
        raise ValueError(f"URL/ID YouTube tidak valid: {value}")
    return candidate


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", nargs="?", type=Path, default=DEFAULT_INPUT, help="CSV input (default: tracks.csv)")
    args = parser.parse_args()
    input_path = args.input if args.input.is_absolute() else Path.cwd() / args.input

    try:
        with input_path.open(encoding="utf-8-sig", newline="") as file:
            reader = csv.DictReader(file)
            required = {"artist", "title", "url"}
            if not reader.fieldnames or not required.issubset(reader.fieldnames):
                raise ValueError("CSV harus memiliki kolom artist,title,url")

            tracks = []
            seen = set()
            for line, row in enumerate(reader, start=2):
                artist = (row.get("artist") or "").strip()
                title = (row.get("title") or "").strip()
                url = (row.get("url") or "").strip()
                source = (row.get("source") or "").strip().lower()
                if not artist or not title or not url:
                    raise ValueError(f"Baris {line}: artist, title, dan url wajib diisi")
                if source and source not in {"ncs", "artist"}:
                    raise ValueError(f"Baris {line}: source harus 'ncs' atau 'artist', bukan {source!r}")
                video_id = get_video_id(url)
                if video_id in seen:
                    raise ValueError(f"Baris {line}: ID video duplikat {video_id}")
                seen.add(video_id)
                track = {"artist": artist, "title": title, "id": video_id}
                if source:
                    track["source"] = source
                tracks.append(track)

        if not tracks:
            raise ValueError("CSV tidak berisi track")

        OUTPUT.write_text(json.dumps(tracks, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        M3U_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        M3U_OUTPUT.write_text(format_m3u(tracks), encoding="utf-8")
        print(f"Berhasil memperbarui {len(tracks)} track di {OUTPUT} dan {M3U_OUTPUT}")
        return 0
    except (OSError, ValueError) as exc:
        print(f"Gagal: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())

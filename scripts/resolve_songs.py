"""Resolve video ID YouTube untuk tiap lagu NCS, lalu tulis src/lib/songs.json.

Jalankan dari folder ncs-player-svelte:
    python scripts/resolve_songs.py

Butuh: pip install yt-dlp
Hasil pencarian disimpan di cache.json sehingga bisa dijalankan ulang tanpa
mengulang pencarian untuk lagu yang sudah punya ID.
"""

import json
import time
from pathlib import Path

from yt_dlp import YoutubeDL

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "cache.json"
OUTPUT = ROOT / "src" / "lib" / "songs.json"

# Kurasi lagu NCS populer (bukan peringkat resmi). Silakan ubah sesuai selera.
SONGS = [s.split("|") for s in """
Alan Walker|Fade
Cartoon|On & On (feat. Daniel Levi)
Elektronomia|Sky High
DEAF KEV|Invincible
Different Heaven & EH!DE|My Heart
Tobu|Hope
Disfigure|Blank
Janji|Heroes Tonight (feat. Johnning)
Alan Walker|Spectre
Alan Walker|Force
Jim Yosef|Firefly
Itro & Tobu|Cloud 9
Tobu|Candyland
Electro-Light|Symbolism
Lost Sky|Fearless pt. II (feat. Chris Linton)
Lost Sky|Dreams pt. II (feat. Sara Skinner)
Warriyo|Mortals (feat. Laura Brehm)
Cartoon|Why We Lose (feat. Coleman Trapp)
Different Heaven|Nekozilla
Ship Wrek, Zookeepers & Trauzers|Vessel
Unknown Brain|Superhero (feat. Chris Linton)
Elektronomia|Energy
K-391|Earth
Syn Cole|Feel Good
Jim Yosef|Link
Tobu|Infectious
Desmeon|Hellcat
Ahrix|Nova
Vanze|Forever (feat. Brenton Mattheus)
Distrion & Electro-Light|Rubik
Spektrem|Shine
JPB|High
Egzod & Maestro Chives|Royalty (feat. Neoni)
NEFFEX|Fight Back
Unknown Brain|Why Do I? (feat. Bri Tolani)
Culture Code|Make Me Move (feat. Karra)
Lensko|Let's Go!
Elektronomia|Limitless
TheFatRat|Xenogenesis
Laszlo|Supernova
""".strip().splitlines()]


def load_json(path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def search(artist, title):
    opts = {"quiet": True, "extract_flat": True, "skip_download": True}
    with YoutubeDL(opts) as ydl:
        entries = ydl.extract_info(
            f"ytsearch5:{artist} - {title} NCS Release", download=False
        )["entries"]
    # Utamakan unggahan channel resmi NCS.
    pick = next(
        (v for v in entries if "nocopyrightsounds" in (v.get("channel") or "").lower()),
        entries[0],
    )
    return pick


def main():
    cache = load_json(CACHE, {})
    resolved = []
    for artist, title in SONGS:
        key = f"{artist} - {title}"
        video_id = cache.get(key)
        if not video_id:
            try:
                pick = search(artist, title)
                video_id = pick["id"]
                cache[key] = video_id
                print(f"+ {key} -> {video_id} ({pick.get('channel')})")
                time.sleep(0.5)
            except Exception as exc:  # noqa: BLE001
                print(f"! Gagal mencari {key}: {exc}")
                continue
        else:
            print(f"= {key} -> {video_id} (cache)")
        resolved.append({"artist": artist, "title": title, "id": video_id})

    CACHE.write_text(json.dumps(cache, indent=2, ensure_ascii=False), encoding="utf-8")
    OUTPUT.write_text(
        json.dumps(resolved, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"\n{len(resolved)}/{len(SONGS)} lagu ditulis ke {OUTPUT}")


if __name__ == "__main__":
    main()

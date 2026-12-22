"""Select 40 popular official NCS YouTube releases and update songs.json.

Popularity is ranked by the latest public view counts returned by YouTube.
Install yt-dlp first: python -m pip install -U yt-dlp
Run: python scripts/select_popular_tracks.py
"""

import json
import re
import sys
from pathlib import Path

from yt_dlp import YoutubeDL

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "src" / "lib" / "songs.json"
LIMIT = 40
SEARCHES = (
    "ytsearch100:NoCopyrightSounds NCS Release",
    "ytsearch100:NoCopyrightSounds official music release",
)


def is_official_ncs(entry: dict) -> bool:
    channel = " ".join(
        str(entry.get(key) or "")
        for key in ("channel", "uploader", "channel_url", "uploader_url")
    ).lower()
    return "nocopyrightsounds" in re.sub(r"[^a-z]", "", channel)


def track_name(entry: dict) -> tuple[str, str] | None:
    title = str(entry.get("track") or entry.get("release_title") or entry.get("title") or "")
    title = re.sub(r"\s*\[(?:NCS\s*)?Release\].*$", "", title, flags=re.IGNORECASE).strip()
    if " - " not in title:
        return None
    artist, name = title.split(" - ", 1)
    artist, name = artist.strip(), name.strip()
    if not artist or not name:
        return None
    return artist, name


def main() -> int:
    options = {"quiet": True, "no_warnings": True, "skip_download": True}
    found = {}
    try:
        with YoutubeDL(options) as ydl:
            for query in SEARCHES:
                result = ydl.extract_info(query, download=False)
                for entry in result.get("entries") or []:
                    if not entry or not entry.get("id") or not is_official_ncs(entry):
                        continue
                    views = entry.get("view_count")
                    name = track_name(entry)
                    if not isinstance(views, int) or not name:
                        continue
                    video_id = str(entry["id"])
                    candidate = {"artist": name[0], "title": name[1], "id": video_id, "views": views}
                    if video_id not in found or views > found[video_id]["views"]:
                        found[video_id] = candidate

        ranked = sorted(found.values(), key=lambda item: item["views"], reverse=True)[:LIMIT]
        if len(ranked) < LIMIT:
            raise RuntimeError(f"Hanya menemukan {len(ranked)} video NCS valid; butuh {LIMIT}.")

        tracks = [{key: item[key] for key in ("artist", "title", "id")} for item in ranked]
        OUTPUT.write_text(json.dumps(tracks, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Berhasil memilih {len(tracks)} video NCS berdasarkan jumlah views dan memperbarui {OUTPUT}")
        for index, item in enumerate(ranked, start=1):
            print(f"{index:02}. {item['artist']} - {item['title']} ({item['views']:,} views)")
        return 0
    except Exception as exc:  # noqa: BLE001
        print(f"Gagal memilih track populer: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())

"""Membuat ikon PWA (PNG) dari desain favicon.svg.

Butuh Pillow: pip install pillow
Jalankan dari root proyek: python scripts/generate_icons.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "static" / "icons"
BG = (23, 18, 51, 255)  # #171233
ACCENT = (255, 207, 63, 255)  # #ffcf3f
SS = 4  # supersampling

NOTE_LINES = [(12, 22), (12, 7), (24, 5), (24, 19)]
NOTE_CIRCLES = [(9, 22), (21, 19)]
NOTE_STROKE = 2.4  # dalam satuan viewBox 32x32


def draw_note(draw: ImageDraw.ImageDraw, canvas: int, k: float) -> None:
    """Gambar not musik; k menskalakan catatan di sekitar pusat kanvas."""
    center = canvas / 2
    scale = canvas / 32 * k
    stroke = max(1, round(NOTE_STROKE * scale))

    def point(x: float, y: float) -> tuple[float, float]:
        return (center + (x - 16) * scale, center + (y - 16) * scale)

    pts = [point(x, y) for x, y in NOTE_LINES]
    draw.line(pts, fill=ACCENT, width=stroke, joint="curve")
    cap = stroke / 2
    for x, y in pts:
        draw.ellipse((x - cap, y - cap, x + cap, y + cap), fill=ACCENT)

    radius = 3 * scale + stroke / 2
    for cx, cy in NOTE_CIRCLES:
        px, py = point(cx, cy)
        draw.ellipse(
            (px - radius, py - radius, px + radius, py + radius),
            outline=ACCENT,
            width=stroke,
        )


def make_icon(size: int, rounded: bool, note_scale: float) -> Image.Image:
    canvas = size * SS
    img = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    if rounded:
        draw.rounded_rectangle((0, 0, canvas - 1, canvas - 1), radius=7 / 32 * canvas, fill=BG)
    else:
        draw.rectangle((0, 0, canvas - 1, canvas - 1), fill=BG)
    draw_note(draw, canvas, note_scale)
    return img.resize((size, size), Image.Resampling.LANCZOS)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    icons = {
        "icon-192.png": make_icon(192, rounded=True, note_scale=1.0),
        "icon-512.png": make_icon(512, rounded=True, note_scale=1.0),
        "icon-maskable-512.png": make_icon(512, rounded=False, note_scale=0.8),
        "apple-touch-icon.png": make_icon(180, rounded=False, note_scale=0.85),
    }
    for name, img in icons.items():
        img.save(OUT / name, optimize=True)
        print("wrote", OUT / name)


if __name__ == "__main__":
    main()

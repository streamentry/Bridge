"""Regenerate original Bridge social cards. Requires Pillow; no network requests."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "og"
OUT.mkdir(parents=True, exist_ok=True)
FONT_ROOT = Path("/usr/share/fonts/truetype/dejavu")


def font(size, bold=False):
    path = FONT_ROOT / ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf")
    return ImageFont.truetype(str(path), size)


def card(filename, eyebrow, lines, subtitle):
    image = Image.new("RGB", (1200, 630), "#faf9f5")
    draw = ImageDraw.Draw(image)
    ink = "#174d3d"
    draw.rectangle((0, 610, 1200, 630), fill=ink)
    draw.rounded_rectangle((856, 79, 1115, 552), radius=129, fill="#e5ede2")
    draw.rectangle((856, 400, 1115, 552), fill="#e5ede2")
    draw.arc((900, 194, 1070, 364), 180, 360, fill=ink, width=30)
    draw.rectangle((900, 279, 929, 460), fill=ink)
    draw.rectangle((1041, 279, 1070, 460), fill=ink)
    draw.line((877, 474, 1093, 474), fill=ink, width=9)
    draw.ellipse((1010, 110, 1072, 172), fill="#e79b6a")
    draw.text((65, 48), "Bridge.", font=font(38, True), fill=ink)
    draw.text((67, 148), eyebrow.upper(), font=font(16, True), fill="#5b6a62")
    y = 204
    for line in lines:
        draw.text((63, y), line, font=font(62), fill=ink)
        y += 78
    draw.text((67, 473), subtitle, font=font(22), fill="#344c43")
    draw.text((67, 549), "LEARN   /   BUILD   /   CONNECT", font=font(15, True), fill=ink)
    target = OUT / filename
    image.save(target, optimize=True)
    assert target.stat().st_size < 300_000
    print(f"{target.relative_to(ROOT)}: 1200 x 630, {target.stat().st_size:,} bytes")


card("default.png", "Practical AI skills, shared locally", ["A little know-how.", "A lot more", "possible."], "Free to learn. Open to adapt. Made to pass on.")
card("learn.png", "Twelve small steps", ["Learn a little.", "Make it useful.", "Pass it on."], "Practical lessons. Fictional exercises. Real skills.")

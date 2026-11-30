"""Build HomeBase logo and icon files from the original artwork (brand/homebase-logo-source.png).

The artwork is never redrawn: we only crop, pad and resize it.
  - Full lockup (house + book + sun, HOMEBASE, LEARN. GROW. THRIVE.): the logo everywhere.
  - Mark only (house + book + sun): only for small square icons where the words cannot be read.
Usage: python3 scripts/make-icons.py   (needs Pillow)
"""
import pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "brand" / "homebase-logo-source.png"
PLATE = (255, 255, 255, 255)  # icons sit on white so the green mark keeps its contrast

src = Image.open(SRC).convert("RGBA")
alpha = src.split()[-1].point(lambda v: 255 if v > 10 else 0)
full_box = alpha.getbbox()
# The mark ends where the first fully empty row below the house begins (before HOMEBASE).
x0, y0, x1, y1 = full_box
split = next(y for y in range(y0 + 50, y1) if not any(alpha.getpixel((x, y)) for x in range(x0, x1)))
mark_alpha = alpha.crop((0, y0, src.width, split))
mx0, _, mx1, _ = mark_alpha.getbbox()
full = src.crop(full_box)
mark = src.crop((mx0, y0, mx1, split))


def fit(img, height=None, width=None):
    if height:
        return img.resize((round(img.width * height / img.height), height), Image.LANCZOS)
    return img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)


def square(img, size, fill):
    """img centred on a size x size plate, scaled so its longest side is fill * size."""
    plate = Image.new("RGBA", (size, size), PLATE)
    scale = fill * size / max(img.width, img.height)
    piece = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    plate.alpha_composite(piece, ((size - piece.width) // 2, (size - piece.height) // 2))
    return plate


out = ROOT / "public"
(out / "brand").mkdir(parents=True, exist_ok=True)
(out / "icons").mkdir(parents=True, exist_ok=True)
fit(full, height=360).save(out / "brand" / "homebase-logo.png", optimize=True)          # transparent lockup
fit(mark, height=360).save(out / "brand" / "homebase-mark.png", optimize=True)          # transparent mark
square(mark, 192, 0.84).save(out / "icons" / "icon-192.png", optimize=True)
square(mark, 512, 0.84).save(out / "icons" / "icon-512.png", optimize=True)
square(mark, 512, 0.62).save(out / "icons" / "icon-maskable-512.png", optimize=True)     # inside the 80% safe circle
square(mark, 180, 0.80).convert("RGB").save(out / "icons" / "apple-touch-icon.png", optimize=True)
square(mark, 32, 0.92).save(out / "icons" / "favicon-32.png", optimize=True)
square(mark, 48, 0.92).save(out / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("full lockup box", full_box, "mark box", (mx0, y0, mx1, split))

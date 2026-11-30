"""Build the June skin's avatar sheets and backgrounds from the source art.

Input: two sheets of circular portraits on white (one 4x2, one 4x4) and two
3:1 scenery banners. Output: three 1200x600 sprite sheets, 4x2 cells, circular
alpha — the geometry components/ui/Avatar expects — plus two 1920x640 scenes.

    python tools/build-pride-assets.py <source-dir> public/assets/img
"""
import os
import statistics
import sys

from PIL import Image, ImageDraw

if len(sys.argv) != 3:
    raise SystemExit(
        "usage: build-pride-assets.py <source-dir> <public/assets/img>\n"
        "  source-dir holds the artist's sheets: image_a9e79d.png (4x2 portraits),\n"
        "  image_56124f.png (4x4 portraits), image_fe63f5.png and image_d6a771.png\n"
        "  (3:1 scenery). Rename the tables below if yours differ."
    )

SRC, OUT = sys.argv[1], sys.argv[2]
SHEET_W, SHEET_H, CELL = 1200, 600, 300

# (file, columns, rows) read in this order, so portrait 0 is the first tile.
PORTRAIT_SHEETS = [
    ("image_a9e79d.png", 4, 2),
    ("image_56124f.png", 4, 4),
]

# (file, output name) — 3:1 scenes, resized to the repo's 1920x640.
SCENES = [
    ("image_fe63f5.png", "background-pride-rooftop.webp"),
    ("image_d6a771.png", "background-pride-riverside.webp"),
]


def content_mask(cell):
    """Pixels that are not the near-white paper or glow around the disc."""
    rgb = cell.convert("RGB")
    width, height = rgb.size
    pixels = rgb.load()
    mask = Image.new("L", (width, height), 0)
    out = mask.load()
    for y in range(height):
        for x in range(width):
            r, g, b = pixels[x, y]
            lightest = min(r, g, b)
            spread = max(r, g, b) - lightest
            out[x, y] = 0 if lightest > 236 and spread < 16 else 255
    return mask


def longest_runs(mask):
    """The longest run of mask pixels per row, with its extent."""
    width, height = mask.size
    pixels = mask.load()
    runs = {}
    for y in range(height):
        x = 0
        while x < width:
            if not pixels[x, y]:
                x += 1
                continue
            left = x
            while x < width and pixels[x, y]:
                x += 1
            length = x - left
            if length > runs.get(y, (0, 0, 0))[0]:
                runs[y] = (length, left, x - 1)
    return runs


def disc_geometry(mask):
    """Centre and diameter of the disc in a cell.

    A centroid is wrong here: the sheets scatter sparkles and hearts outside
    the disc, which drags the centre sideways and clips the artwork. The disc
    is instead the set of rows whose longest run is near the global maximum —
    no stray graphic is ever that long — and the widest run gives the
    horizontal extent.
    """
    runs = longest_runs(mask)
    if not runs:
        return None
    widest = max(length for length, _, _ in runs.values())
    disc_rows = [y for y, (length, _, _) in runs.items() if length >= widest * 0.92]
    top, bottom = min(disc_rows), max(disc_rows)
    y_star = max(runs, key=lambda y: runs[y][0])
    _, left, right = runs[y_star]
    diameter = max(widest, bottom - top + 1)
    return (left + right) / 2, (top + bottom) / 2, diameter


def portraits_from(source, columns, rows):
    sheet = Image.open(os.path.join(SRC, source)).convert("RGB")
    width, height = sheet.size
    cell_w, cell_h = width / columns, height / rows
    portraits = []
    for row in range(rows):
        for column in range(columns):
            cell = sheet.crop(
                (
                    int(round(column * cell_w)),
                    int(round(row * cell_h)),
                    int(round((column + 1) * cell_w)),
                    int(round((row + 1) * cell_h)),
                )
            )
            geometry = disc_geometry(content_mask(cell))
            if geometry is None:
                raise SystemExit(f"no disc found in {source} cell {row},{column}")
            cx, cy, diameter = geometry
            # 6% slack keeps the disc's paper ring inside the circular clamp, so
            # the alpha edge never bites into hair or artwork at the rim.
            half = diameter / 2 * 1.06
            left = max(0, cx - half)
            top = max(0, cy - half)
            square = cell.crop(
                (
                    int(left),
                    int(top),
                    int(min(cell.width, left + 2 * half)),
                    int(min(cell.height, top + 2 * half)),
                )
            )
            disc = square.resize((CELL, CELL), Image.LANCZOS).convert("RGBA")
            # Supersample the mask: a 1x ellipse leaves visible jaggies on a dark page.
            big = 4
            alpha = Image.new("L", (CELL * big, CELL * big), 0)
            ImageDraw.Draw(alpha).ellipse((0, 0, CELL * big - 1, CELL * big - 1), fill=255)
            disc.putalpha(alpha.resize((CELL, CELL), Image.LANCZOS))
            portraits.append(disc)
    return portraits


def write_sheet_sets(portraits):
    paths = []
    for number, first in enumerate(range(0, len(portraits), 8), start=1):
        canvas = Image.new("RGBA", (SHEET_W, SHEET_H), (0, 0, 0, 0))
        for index, portrait in enumerate(portraits[first:first + 8]):
            canvas.alpha_composite(portrait, ((index % 4) * CELL, (index // 4) * CELL))
        name = "pride-avatars.webp" if number == 1 else f"pride-avatars-{number}.webp"
        path = os.path.join(OUT, name)
        canvas.save(path, "WEBP", quality=88, method=6)
        paths.append(path)
    return paths


def write_scenes():
    paths = []
    for source, name in SCENES:
        scene = Image.open(os.path.join(SRC, source)).convert("RGB")
        path = os.path.join(OUT, name)
        scene.resize((1920, 640), Image.LANCZOS).save(path, "WEBP", quality=86, method=6)
        paths.append(path)
    return paths


def main():
    os.makedirs(OUT, exist_ok=True)
    portraits = []
    for source, columns, rows in PORTRAIT_SHEETS:
        found = portraits_from(source, columns, rows)
        print(f"{source}: {len(found)} portraits")
        portraits.extend(found)
    print(f"{len(portraits)} portraits total")
    for path in write_sheet_sets(portraits) + write_scenes():
        print("wrote", path, os.path.getsize(path) // 1024, "KB")


if __name__ == "__main__":
    main()

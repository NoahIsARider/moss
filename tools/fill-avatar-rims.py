"""Fill exterior sprite-sheet paper with each portrait's own background color.

Usage: python tools/fill-avatar-rims.py [asset-directory]
Only the outer paper/alpha is filled; interior illustration pixels stay intact.
Sheets are saved losslessly so the repair introduces no new compression halo.
The existing Avatar CSS supplies the final circular clip.
"""
import math
from pathlib import Path
import statistics
import sys

from PIL import Image


def paper(rgb):
    return min(rgb) > 205 and max(rgb) - min(rgb) < 60


def geometry(cell):
    pixels = cell.load()
    samples = []
    for y in range(int(cell.height * .02), int(cell.height * .43)):
        xs = [x for x in range(cell.width)
              if pixels[x, y][3] > 200 and not paper(pixels[x, y][:3])]
        if len(xs) < cell.width * .2:
            continue
        left, right = min(xs), max(xs)
        if abs((left + right) / 2 - cell.width / 2) < cell.width * .1:
            samples.append((y, (right - left) / 2, (left + right) / 2))
    ys = [y for y, _, _ in samples]
    zs = [half * half + y * y for y, half, _ in samples]
    my, mz = statistics.mean(ys), statistics.mean(zs)
    cy = sum((y - my) * (z - mz) for y, z in zip(ys, zs)) / sum((y - my) ** 2 for y in ys) / 2
    radius = math.sqrt(mz - 2 * cy * my + cy * cy)
    cx = statistics.median(x for _, _, x in samples)
    if not cell.width * .35 < radius < cell.width * .55:
        raise ValueError(f"Unexpected portrait geometry: {cx}, {cy}, {radius}")
    return cx, cy, radius


def fill(cell):
    cx, cy, radius = geometry(cell)
    pixels = cell.load()
    # This small patch sits just inside the top of the colored disc, above hair.
    top = max(0, round(cy - radius + 12))
    colors = [pixels[x, y][:3]
              for y in range(top, top + 6)
              for x in range(round(cx) - 5, round(cx) + 6)
              if not paper(pixels[x, y][:3]) and pixels[x, y][3] > 240]
    if not colors:
        raise ValueError("No background sample found")
    background = tuple(round(statistics.median(c[i] for c in colors)) for i in range(3))
    result = cell.copy()
    out = result.load()
    changed = 0
    for y in range(cell.height):
        for x in range(cell.width):
            r, g, b, alpha = pixels[x, y]
            distance = math.hypot(x - cx, y - cy)
            # A geometric guard protects cream clothes and white/gray hair.
            upper_paper = y < cy and (
                distance >= radius - 1.5 or (
                    distance >= radius - 8 and min(r, g, b) > 190
                    and max(r, g, b) - min(r, g, b) < 70
                )
            )
            lower_paper = y >= cy and distance >= radius - 1 and min(r, g, b) > 236 and max(r, g, b) - min(r, g, b) < 35
            if alpha < 255 or upper_paper or lower_paper:
                out[x, y] = (*background, 255)
                changed += 1
    return result, changed, background


def main():
    directory = Path(sys.argv[1] if len(sys.argv) > 1 else "public/assets/img")
    for path in sorted(directory.glob("*avatars*.webp")):
        image = Image.open(path).convert("RGBA")
        width, height = image.width // 4, image.height // 2
        if (width, height) != (300, 300):
            raise ValueError(f"Unexpected sprite layout: {path}")
        if not any(
            paper(image.getpixel((index % 4 * width + x, index // 4 * height + y))[:3])
            for index in range(8) for y in range(24) for x in range(width)
            if math.hypot(x - 149.5, y - 149.5) < 148
        ):
            print(f"Already filled: {path}")
            continue
        total = 0
        for index in range(8):
            x, y = index % 4 * width, index // 4 * height
            result, changed, color = fill(image.crop((x, y, x + width, y + height)))
            image.paste(result, (x, y))
            total += changed
            print(path.name, index, color, changed)
        image.convert("RGB").save(path, "WEBP", lossless=True, method=6)
        print(f"Saved {path}: {total} exterior pixels filled")


if __name__ == "__main__":
    main()

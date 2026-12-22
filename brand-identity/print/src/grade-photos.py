"""Darkens the surroundings of the website's vehicle photos. The car itself is not touched.

Usage: python3 grade-photos.py <folder>
<folder> holds <slug>-1.webp (the photo from the site) and <slug>-mask.png (white = car).
Writes ../photos/<slug>.jpg, fading to Midnight at the edges.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

MIDNIGHT = np.array([11, 11, 13], np.float32)
src = Path(sys.argv[1])
out = Path(__file__).resolve().parent.parent / "photos"


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


for photo in sorted(src.glob("*-1.webp")):
    slug = photo.name.removesuffix("-1.webp")
    img = Image.open(photo).convert("RGB")
    mask = Image.open(src / f"{slug}-mask.png").convert("L").filter(ImageFilter.MinFilter(3))
    w, h = img.size
    car = np.asarray(mask, np.float32) / 255
    ys, xs = np.where(car > 0.5)
    left, right, top, bottom = xs.min(), xs.max(), ys.min(), ys.max()
    cx, half = (left + right) / 2, (right - left) / 2

    px = np.asarray(img, np.float32)
    grey = px @ np.array([0.299, 0.587, 0.114], np.float32)
    dusk = (px * 0.35 + grey[..., None] * 0.65) * np.array([0.95, 0.97, 1.05], np.float32)

    x, y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    # A pool of light on the ground under and around the car, dim everywhere else.
    d = np.hypot((x - cx) / (half * 1.45), (y - (bottom - 0.1 * h)) / (0.30 * h))
    light = 0.13 + 0.30 * smooth(1 - d)
    scene = dusk * light[..., None]

    edge = (
        smooth((x - 0) / (left * 0.95))
        * smooth((w - 1 - x) / ((w - right) * 0.95))
        * smooth(y / (top * 0.95))
        * smooth((h - 1 - y) / ((h - bottom) * 0.95))
    )[..., None]
    scene = scene * edge + MIDNIGHT * (1 - edge)

    a = car[..., None]
    result = px * a + scene * (1 - a)
    Image.fromarray(result.clip(0, 255).astype(np.uint8)).save(out / f"{slug}.jpg", quality=93, subsampling=0)
    print(slug, f"car box {left},{top} to {right},{bottom} of {w}x{h}")

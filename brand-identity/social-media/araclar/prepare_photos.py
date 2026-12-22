"""Turn a FUMES website photo and its car mask into two aligned layers.

  <slug>-sahne.webp  the photo's own surroundings, darkened and fading to transparent
  <slug>-arac.webp   the car alone; no repainting, only an even exposure step

usage: python3 prepare_photos.py PHOTO_DIR MASK_DIR OUT_DIR
"""
import sys
import numpy as np
from PIL import Image, ImageDraw

photos, masks, out = sys.argv[1:4]

MIDNIGHT = np.array([0x0B, 0x0B, 0x0D], np.float32) / 255

# Openings under the roof rails, traced by hand, where daylight sky would otherwise show.
RAIL_GAPS = {
    "renault-duster": [
        [(1276, 383), (1282.5, 393), (1307, 392.5), (1350, 388), (1372, 386.5), (1335, 384)],
        [(1686.6, 375.6), (1697.4, 392.4), (1770, 394.4), (1774, 382.4), (1736, 377)],
    ],
    "dacia-sandero": [
        [(1245.5, 389.5), (1244.5, 404), (1262, 403), (1327, 397), (1340, 395.5), (1300, 391)],
        [(1625, 383.6), (1630, 402.4), (1694, 404.4), (1697, 391), (1666, 385.6)],
        [(1731, 396.4), (1741, 402.4), (1741.6, 399)],
    ],
}


# The thin roof antennas, traced by hand: the mask model breaks them into dashes.
ANTENNAS = {
    "renault-duster": [(1688.5, 298), (1690.7, 298.8), (1675.3, 363.5), (1672.2, 363.5)],
    "dacia-sandero": [(1628.6, 310.8), (1630.2, 311.2), (1614.5, 370), (1611.2, 370)],
}


def polygon_mask(size, polygons):
    big = Image.new("L", (size[0] * 4, size[1] * 4), 0)
    for poly in polygons:
        ImageDraw.Draw(big).polygon([(x * 4, y * 4) for x, y in poly], fill=255)
    return np.asarray(big.resize(size, Image.LANCZOS), np.float32) / 255


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


for slug in ["renault-duster", "dacia-sandero", "hyundai-bayon", "citroen-c5-aircross"]:
    img = Image.open(f"{photos}/{slug}-1.webp").convert("RGB")
    rgb = np.asarray(img, np.float32) / 255
    mask = np.asarray(Image.open(f"{masks}/mask-{slug}.png"), np.float32) / 255
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)

    mask *= 1 - polygon_mask(img.size, RAIL_GAPS.get(slug, []))

    # Pull the edge in by about a pixel so no daylight fringe remains.
    mask = smooth(mask, 0.35, 0.95)

    if slug in ANTENNAS:
        poly = ANTENNAS[slug]
        foot = int(poly[2][1]) - 4
        mask[:foot, int(poly[3][0]) - 12:int(poly[1][0]) + 12] = 0
        mask = np.maximum(mask, polygon_mask(img.size, [poly]))

    h, w = lum.shape
    ys, xs = np.where(mask > 0.5)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    cx, base = (x0 + x1) / 2, y1 - 0.12 * (y1 - y0)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)

    # Surroundings: mostly neutral, strong in the pool of light around the car, black further out.
    calm = lum[..., None] * 0.78 + rgb * 0.22
    calm = calm ** 1.25
    pool = np.exp(-(((xx - cx) / (0.62 * (x1 - x0))) ** 2 + ((yy - base) / (0.42 * (y1 - y0))) ** 2) * 1.1)
    level = 0.13 + 0.55 * pool
    level = level * (0.35 + 0.65 * smooth(yy, 0.20 * h, 0.55 * h))  # sky goes down furthest
    scene = calm * level[..., None]

    # Never darker than Midnight itself, or the photo area would show as a black patch.
    scene = MIDNIGHT + scene * (1 - MIDNIGHT)

    # Fade to transparent before every photo edge, so the scene sits on any dark ground.
    edge = smooth(xx, 0, 0.27 * w) * smooth(w - xx, 0, 0.27 * w)
    edge = edge * smooth(yy, 0.04 * h, 0.36 * h) * smooth(h - yy, 0, 0.22 * h)
    # Behind the car the scene is filled with its own dark tone, so no bright outline shows.
    scene = scene * (1 - mask[..., None]) + MIDNIGHT * mask[..., None]
    a = np.dstack([scene, edge])
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), "RGBA").save(f"{out}/{slug}-sahne.webp", quality=92, method=4)

    # Car: same hue and shape, a uniform exposure step. White paint is lowered a little more.
    gain = 0.80 if slug == "hyundai-bayon" else 0.95
    car = np.dstack([rgb * gain, mask])
    Image.fromarray((np.clip(car, 0, 1) * 255).astype(np.uint8), "RGBA").save(f"{out}/{slug}-arac.webp", quality=95, method=4)
    print(slug, (int(x0), int(y0), int(x1), int(y1)))

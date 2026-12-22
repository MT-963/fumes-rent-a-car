"""Checks the finished PDFs, not just the source artwork.

- every QR code on every page of out/cmyk (or out/rgb) opens the right address,
  read by two different decoders, also when small, blurred and photographed at an angle
- finished size and bleed boxes, embedded fonts, CMYK-only colour
- the logo inside the RGB PDFs matches the original pixel for pixel (see-through edges: within one level)

Needs: pip install opencv-python-headless zxing-cpp pypdf pillow, and poppler (pdftoppm)
"""
import json
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from urllib.parse import unquote

import cv2
import numpy as np
import zxingcpp
from PIL import Image
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
MM = 72 / 25.4
CONFIG = json.loads((ROOT / "config.json").read_text("utf8"))
WA = f"https://wa.me/{CONFIG['whatsappNumber']}"
CAR = {v["slug"]: v["name"] for v in CONFIG["vehicles"]}
LOCALES = ["tr", "ar", "en"]


def expected(name, page):
    """What the code on this page must open, written out here independently of the build."""
    if name.startswith("kartvizit"):
        return WA if page == 1 else None
    if name.startswith("anahtarlik"):
        return f"{WA}?text=Merhaba, bir FUMES anahtarı buldum." if page == 1 else None
    if name == "qr-masa-karti":
        return WA
    general = {
        "tr": "Merhaba, araç kiralama hakkında bilgi almak istiyorum.",
        "ar": "مرحباً، أريد الاستفسار عن استئجار سيارة.",
        "en": "Hello, I would like information about renting a car.",
    }
    support = {
        "tr": "Merhaba, kiraladığım araçla ilgili bir sorum var.",
        "ar": "مرحباً، لدي سؤال عن السيارة التي استأجرتها.",
        "en": "Hello, I have a question about the car I rented.",
    }
    if name.startswith("karsilama"):
        return f"{WA}?text={support[name[-2:]]}" if page == 1 else None
    if name.startswith("qr-whatsapp"):
        return f"{WA}?text={general[name[-2:]]}"
    if name == "afis" or (name == "el-ilani" and page == 1):
        return f"{WA}?text={general['tr']}"
    if name.startswith("qr-site"):
        return f"{CONFIG['siteUrl']}/{name[-2:]}"
    if name.startswith("qr-") and name[3:] in CAR:
        car = CAR[name[3:]]
        return WA + "?text=" + {
            "tr": f"Merhaba, {car} aracı hakkında bilgi almak istiyorum.",
            "ar": f"مرحباً، أريد الاستفسار عن سيارة {car}.",
            "en": f"Hello, I would like to inquire about the {car}.",
        }[LOCALES[page]]
    return None


def read_zxing(img):
    return [unquote(r.text) for r in zxingcpp.read_barcodes(img)]


def read_opencv(img):
    """OpenCV's reader is picky about size, so it gets the code at three."""
    texts = []
    for w in (450, 600, 900):
        small = cv2.resize(img, (w, round(w * img.shape[0] / img.shape[1])), interpolation=cv2.INTER_AREA)
        texts.append(unquote(cv2.QRCodeDetector().detectAndDecode(small)[0]))
    return texts


def phone_photo(img, box):
    """A 12-megapixel phone photo of the code filling about a third of the frame: tilted, soft and noisy."""
    x0, y0, x1, y1 = box
    side = max(x1 - x0, y1 - y0)
    pad = int(side * 0.25)
    crop = img[max(0, y0 - pad):y1 + pad, max(0, x0 - pad):x1 + pad]
    crop = cv2.resize(crop, (900, round(900 * crop.shape[0] / crop.shape[1])), interpolation=cv2.INTER_AREA)
    h, w = crop.shape[:2]
    src = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    dst = np.float32([[w * 0.10, h * 0.04], [w * 0.93, h * 0.10], [w, h * 0.97], [0, h * 0.90]])
    shot = cv2.warpPerspective(crop, cv2.getPerspectiveTransform(src, dst), (w, h), borderValue=(90, 90, 90))
    shot = cv2.GaussianBlur(shot, (0, 0), 1.6)
    noise = np.random.default_rng(1).normal(0, 9, shot.shape)
    return np.clip(shot * 0.75 + 25 + noise, 0, 255).astype(np.uint8)


def check(pdf):
    pdf = Path(pdf)
    problems, codes = [], 0
    reader = PdfReader(pdf)
    for i, page in enumerate(reader.pages):
        trim, media = page.trimbox, page.mediabox
        for a, b in ((trim.left, media.left), (trim.bottom, media.bottom)):
            if abs(float(a - b) - 3 * MM) > 0.05:
                problems.append(f"page {i + 1}: bleed is not 3 mm")
    fonts = subprocess.run(["pdffonts", pdf], capture_output=True, text=True, check=True).stdout.splitlines()[2:]
    if any(line[-30:].split()[-5] != "yes" for line in fonts):
        problems.append("font not embedded")
    if "cmyk" in pdf.parts:
        images = subprocess.run(["pdfimages", "-list", pdf], capture_output=True, text=True, check=True).stdout
        if any(line.split()[5] in ("rgb", "icc") and line.split()[6] == "3" for line in images.splitlines()[2:]):
            problems.append("RGB image left in CMYK file")
        ops = "".join(page.get_contents().get_data().decode("latin1") for page in reader.pages)
        if re.search(r"^[\d. ]+ (rg|RG)$", ops, re.M):
            problems.append("RGB colour left in CMYK file")
        inks = [sum(map(float, m.split())) for m in re.findall(r"^((?:[\d.]+ ){4})[kK]$", ops, re.M)]
        if inks and max(inks) > 3.0:
            problems.append(f"ink coverage {max(inks):.0%}")
        if "0.722 0.675 0.671 0.882" in ops or ("0 0 0 1 k" not in ops and "0 0 0 1 K" not in ops and any(expected(pdf.stem, i) for i in range(len(reader.pages)))):
            problems.append("dark text on Ivory is not plain black ink")
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["pdftoppm", "-r", "300" if reader.pages[0].mediabox.width < 700 else "150", "-png", pdf, f"{tmp}/p"], check=True, stderr=subprocess.DEVNULL)
        for i, png in enumerate(sorted(Path(tmp).glob("*.png"))):
            want = expected(pdf.stem, i)
            img = cv2.imread(str(png))
            found = zxingcpp.read_barcodes(img)
            got = [unquote(r.text) for r in found]
            if got != ([want] if want else []):
                problems.append(f"page {i + 1}: expected {want}, read {got}")
                continue
            if not want:
                continue
            codes += 1
            p = found[0].position
            xs = [q.x for q in (p.top_left, p.top_right, p.bottom_left, p.bottom_right)]
            ys = [q.y for q in (p.top_left, p.top_right, p.bottom_left, p.bottom_right)]
            if want not in read_opencv(img[max(0, min(ys) - 40):max(ys) + 40, max(0, min(xs) - 40):max(xs) + 40]):
                problems.append(f"page {i + 1}: second decoder failed")
            if want not in read_zxing(phone_photo(img, (min(xs), min(ys), max(xs), max(ys)))):
                problems.append(f"page {i + 1}: not readable in a simulated phone photo")
    if "rgb" in pdf.parts:
        original = np.asarray(Image.open(ROOT.parent / "logo" / "fumes-logo-original.png"))
        seen = np.zeros(1)
        for page in reader.pages:
            for image in page.images:
                if image.image.size == (2650, 1536):
                    seen = np.asarray(image.image.convert("RGBA"))
        visible = original[..., 3] > 0
        if seen.shape != original.shape:
            problems.append("original logo not found")
        else:
            # PDF stores see-through edge pixels with their colour rounded, which shifts them by at most one level.
            shift = np.abs(seen[..., :3].astype(int) - original[..., :3]).max(axis=2) * (original[..., 3] / 255)
            solid = original[..., 3] == 255
            if not np.array_equal(seen[..., 3], original[..., 3]) or shift[solid].max() > 0 or shift[visible].max() > 1:
                problems.append("logo pixels differ from the original")
    return pdf.parent.name + "/" + pdf.name, codes, problems


if __name__ == "__main__":
    files = [str(p) for d in ("cmyk", "rgb") for p in sorted((OUT / d).glob("*.pdf"))]
    failed = 0
    with ProcessPoolExecutor(4) as pool:
        for name, codes, problems in pool.map(check, files):
            failed += bool(problems)
            print(f"{'FAIL' if problems else 'ok  '} {name}  codes: {codes}  {'; '.join(problems)}")
    print(f"{len(files)} files, {failed} failed")
    sys.exit(bool(failed))

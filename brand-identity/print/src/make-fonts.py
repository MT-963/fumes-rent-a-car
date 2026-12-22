"""Fixed-weight cuts of the variable brand fonts, so PDFs embed clean TrueType and Word can use them.

Needs: pip install fonttools. The fonts stay under the SIL Open Font License (see ../../fonts/OFL-*.txt).
"""
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
CUTS = [
    ("Archivo-Variable", {"wght": 500, "wdth": 125}, "Archivo-ExpandedMedium", "Archivo Expanded Medium", "Regular"),
    ("Manrope-Variable", {"wght": 400}, "Manrope-Regular", "Manrope", "Regular"),
    ("Manrope-Variable", {"wght": 600}, "Manrope-SemiBold", "Manrope SemiBold", "Regular"),
    ("Manrope-Variable", {"wght": 700}, "Manrope-Bold", "Manrope", "Bold"),
    ("Alexandria-Variable", {"wght": 400}, "Alexandria-Regular", "Alexandria", "Regular"),
]
(ROOT / "fonts").mkdir(exist_ok=True)
for source, axes, out, family, style in CUTS:
    font = instancer.instantiateVariableFont(TTFont(ROOT.parent / "fonts" / f"{source}.ttf"), axes)
    name = font["name"]
    full = family if style == "Regular" else f"{family} {style}"
    for name_id, value in ((1, family), (2, style), (3, f"{out};print"), (4, full), (6, out)):
        name.setName(value, name_id, 3, 1, 0x409)
    for name_id in (16, 17, 21, 22, 25):
        name.removeNames(nameID=name_id)
    bold = style == "Bold"
    font["OS/2"].usWeightClass = axes["wght"]
    font["OS/2"].fsSelection = (font["OS/2"].fsSelection & ~0x61) | (0x20 if bold else 0x40)
    font["head"].macStyle = int(bold)
    font.save(ROOT / "fonts" / f"{out}.ttf")

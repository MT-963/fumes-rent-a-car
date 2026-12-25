"""Word letterhead (office/), email signature (email-signature/) and WhatsApp profile images (whatsapp-business/).

Needs: pip install python-docx pillow
"""
import json
from pathlib import Path

from docx import Document
from docx.enum.text import WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt, RGBColor
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LOGOS = ROOT.parent / "logo"
LOGO_ON_LIGHT = LOGOS / "FUMES-black.png"
LOGO_ON_DARK = LOGOS / "FUMES-white.png"
CONFIG = json.loads((ROOT / "config.json").read_text("utf8"))
MIDNIGHT = (11, 11, 13)


def letterhead():
    doc = Document()
    s = doc.sections[0]
    s.page_width, s.page_height = Mm(210), Mm(297)
    s.left_margin = s.right_margin = Mm(20)
    s.top_margin, s.bottom_margin = Mm(48), Mm(30)
    s.header_distance, s.footer_distance = Mm(17), Mm(12)

    normal = doc.styles["Normal"]
    normal.font.name = "Manrope"
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGBColor(*MIDNIGHT)
    fonts = normal.element.rPr.rFonts
    fonts.set(qn("w:cs"), "IBM Plex Sans Arabic")
    fonts.set(qn("w:eastAsia"), "Manrope")
    normal.paragraph_format.line_spacing = 1.4
    normal.paragraph_format.space_after = Pt(8)
    lang = OxmlElement("w:lang")
    for key, value in (("w:val", "tr-TR"), ("w:bidi", "ar-SA")):
        lang.set(qn(key), value)
    normal.element.rPr.append(lang)

    pic = s.header.paragraphs[0].add_run().add_picture(str(LOGO_ON_LIGHT), width=Mm(42))
    pic._inline.docPr.set("descr", "FUMES")

    p = s.footer.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    p.style = doc.styles["Normal"]
    p.paragraph_format.tab_stops.add_tab_stop(Mm(85), WD_TAB_ALIGNMENT.CENTER)
    p.paragraph_format.tab_stops.add_tab_stop(Mm(170), WD_TAB_ALIGNMENT.RIGHT)
    border = OxmlElement("w:pBdr")
    top = OxmlElement("w:top")
    for key, value in (("val", "single"), ("sz", "8"), ("space", "8"), ("color", "C6A46A")):
        top.set(qn(f"w:{key}"), value)
    border.append(top)
    p._p.get_or_add_pPr().insert_element_before(border, "w:shd", "w:tabs", "w:spacing", "w:ind", "w:jc", "w:rPr")
    for text, bold in (
        ("FUMES RENT A CAR", True),
        (f"\tWhatsApp {CONFIG['whatsappDisplay']}", False),
        (f"\t{CONFIG['siteDisplay']}", False),
    ):
        run = p.add_run(text)
        run.font.size = Pt(8)
        run.bold = bold

    doc.core_properties.title = "FUMES RENT A CAR"
    doc.core_properties.author = "FUMES RENT A CAR"
    doc.save(ROOT / "office" / "fumes-antetli-kagit.docx")


def on_midnight(size, logo_width, name, centre=(0.5, 0.5)):
    canvas = Image.new("RGB", size, MIDNIGHT)
    logo = Image.open(LOGO_ON_DARK).convert("RGBA")
    logo = logo.resize((logo_width, round(logo_width * logo.height / logo.width)), Image.LANCZOS)
    canvas.paste(logo, (round(size[0] * centre[0] - logo.width / 2), round(size[1] * centre[1] - logo.height / 2)), logo)
    canvas.save(ROOT / "whatsapp-business" / name)


def cover():
    """1920 x 1080 cover. The profile photo and buttons sit at the bottom, so that part stays quiet."""
    w, h = 1920, 1080
    canvas = Image.new("RGB", (w, h), MIDNIGHT)
    photo = Image.open(ROOT / "photos" / "citroen-c5-aircross.jpg")
    photo = photo.resize((w, h), Image.LANCZOS)
    canvas.paste(photo, (0, 0))
    canvas.save(ROOT / "whatsapp-business" / "kapak-1920x1080.jpg", quality=93, subsampling=0)


def signature():
    logo = Image.open(LOGO_ON_LIGHT).resize((480, round(480 * 325 / 1539)), Image.LANCZOS)
    logo.save(ROOT / "email-signature" / "fumes-logo.png")
    number, shown = CONFIG["whatsappNumber"], CONFIG["whatsappDisplay"]
    site = CONFIG["siteUrl"]
    display = CONFIG.get("siteDisplay") or (site or "").removeprefix("https://")
    site_row = (
        f'<br><a href="{site}" style="color:#0b0b0d;text-decoration:none">{display}</a>' if site else ""
    )
    font = "font-family:Manrope,'Segoe UI',Arial,sans-serif;color:#0b0b0d"
    html = f"""<!doctype html>
<html lang="tr">
<meta charset="utf-8">
<title>FUMES e-posta imzası</title>
<body style="margin:24px;background:#fff">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">
  <tr>
    <td style="padding:0 24px 0 0;vertical-align:middle"><img src="fumes-logo.png" width="160" height="34" alt="FUMES RENT A CAR" style="display:block;border:0"></td>
    <td style="padding:0 0 0 24px;border-left:2px solid #c6a46a;vertical-align:middle;{font};font-size:13px;line-height:20px">
      <strong style="font-size:15px;line-height:22px">Ad Soyad</strong><br>
      Görev<br>
      <strong>FUMES RENT A CAR</strong><br>
      <a href="https://wa.me/{number}" style="color:#0b0b0d;text-decoration:none">WhatsApp {shown}</a>{site_row}
    </td>
  </tr>
</table>
</body>
</html>
"""
    (ROOT / "email-signature" / "fumes-imza.html").write_text(html, "utf8")


letterhead()
# WhatsApp shows the profile photo in a circle: the logo stays well inside it.
on_midnight((1080, 1080), 760, "profil-1080x1080.png")
cover()
signature()

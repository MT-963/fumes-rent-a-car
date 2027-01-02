/** Artwork for every printed piece. Sizes are in millimetres, finished size without bleed. */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./codes.mjs";

export const BLEED = 3;
const LOGO_RATIO = 325 / 1539;

const WA_GLYPH =
  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.43-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.3 11.3 0 0 0 12.05.7C5.79.7.7 5.79.7 12.05c0 2 .52 3.95 1.52 5.67L.6 23.3l5.72-1.5a11.3 11.3 0 0 0 5.42 1.38h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02"/></svg>';

const at = (x, y, w, h) =>
  `left:${x}mm;top:${y}mm;${w == null ? "" : `width:${w}mm;`}${h == null ? "" : `height:${h}mm;`}`;

/** FUMES's own logo files, never altered: white for dark and photo backgrounds, black for light ones. */
const logo = (x, y, w, colour = "white") =>
  `<img class="abs logo" style="${at(x, y, w)}" src="../../logo/FUMES-${colour}.png" alt="FUMES">`;
const logoCentred = (pageW, y, w) => logo((pageW - w) / 2, y, w);
export const logoHeight = (w) => w * LOGO_RATIO;

/** size includes the quiet zone, which is part of the SVG. */
function qr(id, x, y, size) {
  const file = path.join(ROOT, "out", "qr", `${id}.svg`);
  if (!existsSync(file)) throw new Error(`Missing ${id}.svg, run npm run qr first`);
  return `<div class="abs qr" style="${at(x, y, size, size)}">${readFileSync(file, "utf8")}</div>`;
}

/** Thin lines below a horizon, each gap 1.35 times the last. */
function horizon(top, height, first = 0.9) {
  let y = 0;
  let gap = first;
  let lines = "";
  while (y <= height) {
    lines += `<i style="top:${y.toFixed(2)}mm"></i>`;
    y += gap;
    gap *= 1.35;
  }
  return `<div class="horizon" style="top:${top}mm;height:${height}mm">${lines}</div>`;
}

/** Car box inside each 2400 x 1350 photo, from grade-photos.py. */
const CAR_BOX = {
  "renault-duster": [589, 299, 2022, 1228],
  "dacia-sandero": [535, 312, 1979, 1211],
  "hyundai-bayon": [387, 369, 2008, 1221],
  "citroen-c5-aircross": [540, 377, 1935, 1199],
};

/** Places a photo so that the car itself is carW wide, centred on cx, with its wheels at groundY. */
function car(slug, cx, groundY, carW) {
  const [l, t, r, b] = CAR_BOX[slug];
  const s = carW / (r - l);
  return `<img class="car" style="${at(cx - ((l + r) / 2) * s, groundY - b * s, 2400 * s)}" src="../photos/${slug}.jpg" alt=""><div class="abs carbox" style="${at(cx - carW / 2, groundY - (b - t) * s, carW, (b - t) * s)}"></div>`;
}

const page = (inner, cls = "", attrs = "") => ({ inner, cls, attrs });
const number = (c) => `<span class="wa"><span style="display:contents">${WA_GLYPH}</span><span class="num">${c.whatsappDisplay}</span></span>`;
const domain = (c) => (c.siteUrl ? `<div>${c.siteDisplay}</div>` : "");

const TEXT = {
  tr: {
    dir: "ltr",
    welcome: "Hoş geldiniz",
    thanks: "İyi yolculuklar",
    welcomeBody:
      "Bizi tercih ettiğiniz için teşekkür ederiz. Yolculuğunuz sırasında bir sorunuz olursa WhatsApp üzerinden bize yazabilirsiniz.",
    vehicle: "Araç",
    returnAt: "İade tarihi ve saati",
    ask: "WhatsApp’tan bize yazın",
    askBody: "Araçlarımız ve kiralama koşulları hakkında bilgi almak için kodu okutun.",
    vehicleAsk: "Bu araç hakkında bilgi alın",
    vehicleBody: "Kodu okutun, WhatsApp’tan bize yazın.",
    site: "Araçlarımızı inceleyin",
    siteBody: "Web sitemizi açmak için kodu okutun.",
  },
  ar: {
    dir: "rtl",
    welcome: "أهلاً وسهلاً",
    thanks: "رحلة سعيدة",
    welcomeBody: "شكراً لاختياركم لنا. إذا كان لديكم أي سؤال خلال رحلتكم، يمكنكم مراسلتنا عبر واتساب.",
    vehicle: "السيارة",
    returnAt: "تاريخ ووقت الإرجاع",
    ask: "راسلونا عبر واتساب",
    askBody: "امسحوا الرمز للاستفسار عن سياراتنا وشروط الإيجار.",
    vehicleAsk: "استفسروا عن هذه السيارة",
    vehicleBody: "امسحوا الرمز وراسلونا عبر واتساب.",
    site: "تصفحوا سياراتنا",
    siteBody: "امسحوا الرمز لفتح موقعنا.",
  },
  en: {
    dir: "ltr",
    welcome: "Welcome",
    thanks: "Enjoy the drive",
    welcomeBody: "Thank you for choosing us. If you have a question during your trip, message us on WhatsApp.",
    vehicle: "Vehicle",
    returnAt: "Return date and time",
    ask: "Message us on WhatsApp",
    askBody: "Scan the code to ask about our cars and rental conditions.",
    vehicleAsk: "Ask about this car",
    vehicleBody: "Scan the code and message us on WhatsApp.",
    site: "See our cars",
    siteBody: "Scan the code to open our website.",
  },
};
const LOCALES = Object.keys(TEXT);
const langAttrs = (l) => `lang="${l}" dir="${TEXT[l].dir}"`;

function businessCard(c, person) {
  const who = person
    ? `<div class="display" style="font-size:10.5pt">${person.name}</div><div class="soft" style="font-size:7.5pt;margin-top:.8mm">${person.title}</div>`
    : `<div class="display" style="font-size:10.5pt">FUMES RENT A CAR</div>
       <div class="soft" style="font-size:7.5pt;margin-top:1mm">Araç kiralama · Car rental<br><span lang="ar" dir="rtl">تأجير السيارات</span></div>`;
  return [
    page(logoCentred(85, (55 - logoHeight(54)) / 2, 54)),
    page(
      `<div class="abs" style="${at(7, 8, 44)}">${who}</div>
       <div class="abs line" style="${at(7, 32, 12)}"></div>
       <div class="abs" style="left:7mm;bottom:7.4mm;font-size:8pt;line-height:1.55">${person ? '<div class="strong">FUMES RENT A CAR</div>' : ""}${number(c)}${domain(c)}</div>
       ${qr("whatsapp", 53, 23, 28)}`,
      "ivory",
    ),
  ];
}

function letterhead(c) {
  return [
    page(
      `${logo(20, 17, 42, "black")}
       <div class="abs line" style="${at(20, 276, 12)}"></div>
       <div class="abs" style="left:20mm;right:20mm;top:280mm;display:flex;justify-content:space-between;font-size:8pt">
         <span class="strong">FUMES RENT A CAR</span>${number(c)}${domain(c)}
       </div>`,
      "white",
      'lang="tr"',
    ),
  ];
}

function keyTag(c, v) {
  return [
    page(logoCentred(45, 35, 33)),
    page(
      `<div class="abs display" style="left:4mm;width:37mm;bottom:53.5mm;font-size:8.4pt;text-align:center">${v.name}</div>
       ${qr("whatsapp-anahtar-bulundu", 7.5, 22, 30)}
       <div class="abs" style="${at(3.5, 52.5, 38)}font-size:5.9pt;line-height:1.4;text-align:center">
         <div class="strong" lang="tr">Bu anahtarı bulduysanız<br>lütfen bize yazın.</div>
         <div class="soft" lang="en">Found this key? Please message us.</div>
         <div style="font-size:7pt;margin-top:1.4mm">${number(c)}</div>
       </div>`,
      "ivory",
    ),
  ];
}

function welcomeCard(c, l) {
  const t = TEXT[l];
  return [
    page(
      `${logoCentred(105, 42, 62)}${horizon(104, 48)}
       <div class="abs display" style="${at(8, 80, 89)}font-size:21pt;text-align:center">${t.welcome}</div>`,
      "",
      langAttrs(l),
    ),
    page(
      `<div class="abs" style="${at(10, 11, 85)}">
         <div class="display" style="font-size:16pt">${t.thanks}</div>
         <div class="line" style="width:12mm;margin:4.5mm 0"></div>
         <p style="font-size:10.5pt">${t.welcomeBody}</p>
       </div>
       <div class="abs" style="${at(10, 66, 85)}font-size:8pt">
         <div class="write"><span>${t.vehicle}</span><b></b></div>
         <div class="write" style="margin-top:6mm"><span>${t.returnAt}</span><b></b></div>
       </div>
       ${qr(`whatsapp-destek-${l}`, t.dir === "rtl" ? 57 : 7, 97, 41)}
       <div class="abs" style="${at(t.dir === "rtl" ? 10 : 51, 104, 45)}">
         <div class="strong" style="font-size:9.5pt;line-height:1.5">${t.ask}</div>
         <div style="font-size:8.5pt;margin-top:2mm">${number(c)}</div>
       </div>`,
      "ivory",
      langAttrs(l),
    ),
  ];
}

/** A6 card: heading, large code, number. Used for general WhatsApp and website codes. */
function codeCard(c, l, id, heading, body, foot) {
  return page(
    `${logoCentred(105, 17, 46)}
     <div class="abs display" style="${at(8, 44, 89)}font-size:14.5pt;text-align:center">${heading}</div>
     ${qr(id, 25, 58, 55)}
     <div class="abs" style="${at(12, 118, 81)}text-align:center;font-size:8.5pt">
       <p class="soft">${body}</p><div style="font-size:10pt;margin-top:2mm">${foot}</div>
     </div>`,
    "",
    langAttrs(l),
  );
}

function vehicleCard(c, v, l) {
  const t = TEXT[l];
  const rtl = t.dir === "rtl";
  return page(
    `${car(v.slug, rtl ? 49 : 99, 64, 82)}
     ${logo(rtl ? 100 : 8, 11, 40)}
     ${qr(`whatsapp-${v.slug}-${l}`, rtl ? 104 : 8, 61, 36)}
     <div class="abs" style="${at(rtl ? 8 : 50, 72, 90)}">
       <div class="display" style="font-size:15pt;line-height:1.15"><bdi dir="ltr">${v.name}</bdi></div>
       <p style="font-size:9pt;margin-top:1.5mm"><span class="strong">${t.vehicleAsk}.</span><br><span class="soft">${t.vehicleBody}</span></p>
       <div style="font-size:9pt;margin-top:1mm">${number(c)}</div>
     </div>`,
    "",
    langAttrs(l),
  );
}

function counterCard(c) {
  const lines = [
    ["tr", TEXT.tr.ask, 15],
    ["ar", TEXT.ar.ask, 14],
    ["en", TEXT.en.ask, 15],
  ].map(([l, s, size]) => `<div class="display" ${langAttrs(l)} style="font-size:${size}pt;text-align:center">${s}</div>`);
  return [
    page(
      `${logoCentred(148, 27, 72)}
       ${qr("whatsapp", 38, 66, 72)}
       <div class="abs" style="${at(10, 148, 128)}display:grid;gap:3mm">${lines.join("")}</div>
       <div class="abs" style="${at(10, 187, 128)}text-align:center;font-size:14pt">${number(c)}</div>`,
    ),
  ];
}

function flyer(c) {
  const grid = c.vehicles
    .map((v, i) => {
      const x = i % 2 ? 74 : 0;
      const y = i < 2 ? 0 : 51;
      return `<div class="abs" style="${at(x, y, 74, 51)}overflow:hidden">${car(v.slug, 37, 41, 56)}
        <div class="abs" style="inset:0;background:linear-gradient(90deg,#0b0b0d,#0b0b0d00 14%,#0b0b0d00 86%,#0b0b0d),linear-gradient(#0b0b0d,#0b0b0d00 14%)"></div>
        <div class="abs strong" style="left:0;right:0;top:44mm;text-align:center;font-size:9pt">${v.name}</div></div>`;
    })
    .join("");
  return [
    page(
      `${car("renault-duster", 74, 163, 134)}
       ${logo(10, 14, 56)}
       <div class="abs display" style="${at(10, 46, 128)}font-size:27pt">Size uygun aracı keşfedin</div>
       <div class="abs line" style="${at(10, 180, 14)}"></div>
       <div class="abs" style="left:10mm;right:10mm;top:187mm;display:flex;justify-content:space-between;align-items:baseline">
         <span style="font-size:10pt">WhatsApp üzerinden bilgi alın</span><span style="font-size:13pt">${number(c)}</span>
       </div>`,
      "",
      'lang="tr"',
    ),
    page(
      `<div class="abs display" style="${at(10, 11, 128)}font-size:19pt">Araçlarımız</div>
       <div class="abs" style="${at(0, 24, 148, 102)}">${grid}</div>
       <div class="abs" style="left:-3mm;right:-3mm;top:138mm;bottom:-3mm;background:var(--fumes-ivory)"></div>
       <div class="abs" style="${at(10, 147, 74)}color:var(--ink)">
         <div class="display" style="font-size:14pt">Kiralamak için bize yazın</div>
         <p style="font-size:9pt;margin-top:3mm">Beğendiğiniz aracı seçin, kodu okutun ve WhatsApp’tan bize yazın. Kiralama koşullarını birlikte görüşelim.</p>
         <div style="font-size:11pt;margin-top:4mm">${number(c)}</div>
         <div style="font-size:9pt" class="strong">${domain(c)}</div>
       </div>
       ${qr("whatsapp-genel-tr", 88, 144, 56)}`,
      "",
      'lang="tr"',
    ),
  ];
}

function poster(c) {
  return [
    page(
      `${car("citroen-c5-aircross", 148.5, 300, 262)}
       ${logo(20, 26, 104)}
       <div class="abs display" style="${at(20, 82, 257)}font-size:50pt">Yolculuğunuzun keyfini çıkarın</div>
       <div class="abs line" style="${at(20, 336, 24)}height:.7mm"></div>
       <div class="abs" style="${at(20, 346, 180)}">
         <div style="font-size:21pt">Araç kiralama için WhatsApp’tan bize yazın</div>
         <div style="font-size:33pt;margin-top:4mm">${number(c)}</div>
         <div style="font-size:18pt">${domain(c)}</div>
       </div>
       ${qr("whatsapp-genel-tr", 211, 334, 66)}`,
      "",
      'lang="tr"',
    ),
  ];
}

export function allPieces(c) {
  const pieces = [
    { id: "kartvizit-kurumsal", w: 85, h: 55, pages: businessCard(c) },
    ...(c.people.length ? c.people : [{ name: "Ad Soyad", title: "Görev", template: true }]).map((p) => ({
      id: p.template ? "kartvizit-kisisel-SABLON" : `kartvizit-${slugify(p.name)}`,
      w: 85,
      h: 55,
      pages: businessCard(c, p),
    })),
    { id: "antetli-kagit", w: 210, h: 297, pages: letterhead(c) },
    ...c.vehicles.map((v) => ({ id: `anahtarlik-${v.slug}`, w: 45, h: 75, pages: keyTag(c, v) })),
    ...LOCALES.map((l) => ({ id: `karsilama-karti-${l}`, w: 105, h: 148, pages: welcomeCard(c, l) })),
    { id: "qr-masa-karti", w: 148, h: 210, pages: counterCard(c) },
    ...LOCALES.map((l) => ({
      id: `qr-whatsapp-${l}`,
      w: 105,
      h: 148,
      pages: [codeCard(c, l, `whatsapp-genel-${l}`, TEXT[l].ask, TEXT[l].askBody, number(c))],
    })),
    ...c.vehicles.map((v) => ({ id: `qr-${v.slug}`, w: 148, h: 105, pages: LOCALES.map((l) => vehicleCard(c, v, l)) })),
    { id: "el-ilani", w: 148, h: 210, pages: flyer(c) },
    { id: "afis", w: 297, h: 420, pages: poster(c) },
  ];
  if (c.siteUrl) {
    for (const l of LOCALES) {
      pieces.push({
        id: `qr-site-${l}`,
        w: 105,
        h: 148,
        pages: [codeCard(c, l, `site-${l}`, TEXT[l].site, TEXT[l].siteBody, `<span class="num">${c.siteDisplay}</span>`)],
      });
    }
  }
  return pieces;
}

function slugify(name) {
  return name
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-");
}

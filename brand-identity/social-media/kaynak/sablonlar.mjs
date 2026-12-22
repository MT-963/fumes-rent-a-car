/**
 * FUMES social templates.
 *
 * renderDesign(design, options) returns { width, height, html, css }: plain markup
 * at the exact export size. It has no dependencies and touches no DOM, so the same file
 * works in the export script here and inside the Marketing Studio.
 *
 * Vehicle facts come in as data (the vehicles table). A field that is empty is left out.
 */

export const FORMATS = {
  post: { width: 1080, height: 1350, top: 72, bottom: 72 },
  kare: { width: 1080, height: 1080, top: 64, bottom: 64 },
  story: { width: 1080, height: 1920, top: 264, bottom: 356 },
};

/** Where the car sits inside its 2400 x 1350 photo: left, top, right, bottom (tyre line). */
export const CAR_BOX = {
  "renault-duster": [589, 302, 2022, 1230],
  "dacia-sandero": [535, 310, 1979, 1212],
  "hyundai-bayon": [385, 368, 2009, 1223],
  "citroen-c5-aircross": [540, 376, 1935, 1201],
};

export const WHATSAPP_NUMBER = "905616119228";
export const WHATSAPP_DISPLAY = "+90 561 611 92 28";

export function whatsappLink(vehicleName, number = WHATSAPP_NUMBER) {
  const text = vehicleName
    ? `Merhaba, ${vehicleName} aracı hakkında bilgi almak istiyorum.`
    : "Merhaba, araçlarınız hakkında bilgi almak istiyorum.";
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

const TRANSMISSION = { manual: "Manuel", automatic: "Otomatik", semi_automatic: "Yarı otomatik" };
const FUEL = { petrol: "Benzin", diesel: "Dizel", hybrid: "Hibrit", plug_in_hybrid: "Şarjlı hibrit", electric: "Elektrik", lpg: "LPG" };

export function specs(v) {
  return [
    v.model_year && ["Model", String(v.model_year)],
    v.transmission && ["Vites", TRANSMISSION[v.transmission]],
    v.fuel_type && ["Yakıt", FUEL[v.fuel_type]],
    v.passenger_capacity && ["Kapasite", `${v.passenger_capacity} kişi`],
  ].filter(Boolean);
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const lines = (s) => esc(s).replace(/\n/g, "<br>");

const WA = `<svg class="wa" viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.43-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.3 11.3 0 0 0 12.05.7C5.79.7.7 5.79.7 12.05c0 2 .52 3.95 1.52 5.67L.6 23.3l5.72-1.5a11.3 11.3 0 0 0 5.42 1.38h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02"/></svg>`;

const ICONS = {
  car: '<path d="M4 16V12.5L6.2 7h11.6L20 12.5V16M4 12.5h16M4 16h16M5.5 16v2.5h2V16M16.500 16v2.500h2V16M7 14.250h1.500M15.500 14.250H17"/>',
  suv: '<path d="M2.500 16.500V11.500L5 6.500h10.500l3 5 3 1v4h-2.250M2.500 16.500h2.250M9.250 16.500h5.500M2.500 11.500h16M10.250 6.500v5M5.500 4.750h9"/><circle cx="7" cy="16.750" r="2.250"/><circle cx="17" cy="16.750" r="2.250"/>',
  crossover: '<path d="M2.500 16.500V12.500L7.500 8h6.500l4 4 3.500 1v3.500h-2.250M2.500 16.500h2.250M9.250 16.500h5.500M2.500 12.500H18M10.500 8v4.500"/><circle cx="7" cy="16.750" r="2.250"/><circle cx="17" cy="16.750" r="2.250"/>',
  steps: '<path d="M4 5.500h2v2H4zM4 11h2v2H4zM4 16.500h2v2H4zM9.500 6.500H20M9.500 12H20M9.500 17.500H20"/>',
  chat: '<path d="M4 4.500h16v11.500H11L6.500 20v-4H4zM8 8.750h8M8 12h5"/>',
};

function base(f, theme = "dark") {
  return `
.d{position:relative;width:${f.width}px;height:${f.height}px;overflow:hidden;font-family:"Manrope",Arial,sans-serif;font-weight:400;
  background:${theme === "ivory" ? "#F4F1EA" : theme === "graphite" ? "#191A1E" : "#0B0B0D"};color:${theme === "ivory" ? "#0B0B0D" : "#F4F1EA"};
  --quiet:${theme === "ivory" ? "rgba(11,11,13,.72)" : "rgba(244,241,234,.72)"};--rule:${theme === "ivory" ? "rgba(11,11,13,.16)" : "rgba(244,241,234,.16)"};font-kerning:normal}
.d *{box-sizing:border-box;margin:0;padding:0}
.d .abs{position:absolute}
.d .logo{position:absolute;height:auto}
.d h1{font-family:"Archivo",Arial,sans-serif;font-stretch:125%;font-weight:500;line-height:1.06;letter-spacing:-.012em;text-wrap:balance}
.d p{color:var(--quiet);line-height:1.45;text-wrap:pretty}
.d .specs{display:flex;border-top:1px solid var(--rule)}
.d .specs div{padding-top:20px;flex:1 1 0}
.d .specs small{display:block;font-size:25px;color:var(--quiet);line-height:1.3}
.d .specs b{display:block;font-size:34px;font-weight:600;line-height:1.35;white-space:nowrap}
.d .contact{display:flex;align-items:center;gap:20px;white-space:nowrap}
.d .contact .wa{width:52px;height:52px;flex:none}
.d .contact span{font-size:32px;font-weight:600}
.d .contact em{font-style:normal;font-size:32px;margin-left:auto}
.d .car{position:absolute;width:2400px;height:1350px;transform-origin:0 0}
.d .car img{position:absolute;inset:0;width:2400px;height:1350px}
.d .line{position:absolute;height:3px;background:#C6A46A}
.d .shot{position:absolute;overflow:hidden}
.d .shot img{position:absolute;width:100%;height:100%;object-fit:cover}
`;
}

/** Widest car, up to max, that still leaves the space above `top` free. */
function fit(slug, max, top, ground) {
  const [x0, y0, x1, y1] = CAR_BOX[slug];
  return Math.min(max, ((ground - top) * (x1 - x0)) / (y1 - y0));
}

/** The first two cars face left in their photo, the other two face right. */
const facesLeft = (slug) => slug === "renault-duster" || slug === "dacia-sandero";

/** Places a car by its visible width, centre and tyre line. The light line runs behind it. */
function car(asset, slug, { w, cx, ground, line }) {
  const [x0, y0, x1, y1] = CAR_BOX[slug];
  const k = w / (x1 - x0);
  const left = cx - ((x0 + x1) / 2) * k;
  const top = ground - y1 * k;
  const style = `left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;transform:scale(${k.toFixed(4)})`;
  const y = line == null ? 0 : top + (y0 + (y1 - y0) * line) * k;
  return `<div class="car" style="${style}"><img src="${asset(`fotograflar/${slug}-sahne.webp`)}"></div>
${line == null ? "" : `<div class="line" style="left:0;right:0;top:${y.toFixed(0)}px"></div>`}
<div class="car" style="${style}"><img src="${asset(`fotograflar/${slug}-arac.webp`)}"></div>`;
}

const logo = (asset, w, style) => `<img class="logo" src="${asset("fumes-logo-original.png")}" style="width:${w}px;${style}">`;

const specRow = (v, style) =>
  `<div class="specs abs" style="left:72px;right:72px;${style}">${specs(v).map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join("")}</div>`;

const contact = (d, style, number = WHATSAPP_DISPLAY) =>
  `<div class="contact abs" style="left:72px;right:72px;${style}">${WA}<span>${esc(d.cta ?? "WhatsApp’tan bilgi alın")}</span><em>${esc(number)}</em></div>`;

/** Horizon field: fine lines whose spacing grows by 1.35 from the horizon down. */
function horizon(f, y, end = f.height, first = 9) {
  let out = "", gap = first;
  for (let at = y, i = 0; at < end; at += gap, gap *= 1.35, i++)
    out += `<div class="abs" style="left:0;right:0;top:${at.toFixed(1)}px;height:1.5px;background:rgba(244,241,234,${(0.10 - Math.min(i, 8) * 0.004).toFixed(3)})"></div>`;
  return out;
}

const pick = (f, post, kare, story) => (f === FORMATS.story ? story : f === FORMATS.kare ? kare : post);

const LAYOUTS = {
  /** Vehicle campaign: headline, whole car on the light line, facts, WhatsApp. */
  kampanya(d, f, a, v) {
    const [h, p] = pick(f, [84, 34], [70, 30], [88, 38]);
    const y = pick(f, 214, 190, 424), ground = pick(f, 1040, 816, 1300);
    const w = fit(v.slug, pick(f, 960, 820, 1010), pick(f, 474, 356, 690), ground);
    return `${car(a, v.slug, { w, cx: 540, ground, line: 0.4 })}
${logo(a, pick(f, 190, 164, 220), `left:72px;top:${f.top}px`)}
<div class="abs" style="right:72px;top:${f.top + pick(f, 32, 26, 40)}px;font-size:${pick(f, 34, 30, 38)}px;font-weight:600">${esc(v.name)}</div>
<h1 class="abs" style="left:72px;right:72px;top:${y}px;font-size:${h}px">${lines(d.headline)}</h1>
${d.body && f !== FORMATS.kare ? `<p class="abs" style="left:72px;width:800px;top:${y + h * 1.06 * d.headline.split("\n").length + 20}px;font-size:${p}px">${lines(d.body)}</p>` : ""}
${specRow(v, `bottom:${f.bottom + pick(f, 104, 92, 110)}px`)}${contact(d, `bottom:${f.bottom}px`)}`;
  },

  /** WhatsApp Status for one vehicle: the name leads, the reader replies to the status. */
  durum(d, f, a, v) {
    const w = fit(v.slug, 1240, 446, 1130);
    return `${car(a, v.slug, { w, cx: facesLeft(v.slug) ? 30 + w / 2 : 1050 - w / 2, ground: 1130, line: null })}
${logo(a, 200, `left:72px;top:${f.top}px`)}
<div class="line" style="left:0;width:${72 + 120}px;top:1212px"></div>
<h1 class="abs" style="left:72px;right:60px;top:${v.name.length > 19 ? 1246 : 1236}px;font-size:${v.name.length > 19 ? 68 : 84}px;white-space:nowrap">${esc(d.headline ?? v.name)}</h1>
<p class="abs" style="left:72px;width:860px;top:1344px;font-size:38px">${lines(d.body)}</p>
<div class="contact abs" style="left:72px;right:72px;bottom:${f.bottom}px">${WA}<span style="font-size:36px">${esc(d.cta)}</span></div>`;
  },

  /** Close crop: the front of the car runs out of the frame. */
  yakin(d, f, a, v) {
    const h = pick(f, 88, 74, 100), ground = pick(f, 1130, 868, 1390);
    const w = fit(v.slug, 1560, f.top + h * 2.12 + 34, ground);
    return `${car(a, v.slug, { w, cx: facesLeft(v.slug) ? 24 + w / 2 : 1056 - w / 2, ground, line: null })}
<h1 class="abs" style="left:72px;right:72px;top:${f.top}px;font-size:${h}px">${lines(d.headline)}</h1>
<div class="abs" style="left:0;right:0;bottom:0;height:${f.bottom + 150}px;background:#0B0B0D"></div>
<div class="line" style="left:0;right:0;bottom:${f.bottom + 150}px"></div>
${logo(a, pick(f, 170, 160, 190), `right:72px;bottom:${f.bottom + pick(f, 0, 0, 0)}px`)}
<div class="abs" style="left:72px;bottom:${f.bottom + 6}px"><b style="font-size:38px;font-weight:600;display:block;line-height:1.35">${esc(v.name)}</b><span style="font-size:32px;color:var(--quiet);line-height:1.4">${esc(d.body)}</span></div>`;
  },

  /** Interior photo above, one thought below. */
  kabin(d, f, a) {
    const cut = pick(f, 800, 610, 1080);
    return `<div class="shot" style="left:0;right:0;top:0;height:${cut}px"><img src="${a(`fotograflar/${d.photo}.webp`)}" style="object-position:${d.focus ?? "50% 50%"}"></div>
<div class="line" style="left:0;right:0;top:${cut}px"></div>
<h1 class="abs" style="left:72px;right:72px;top:${cut + 56}px;font-size:${pick(f, 92, 78, 92)}px">${lines(d.headline)}</h1>
<p class="abs" style="left:72px;width:${pick(f, 640, 640, 820)}px;top:${cut + pick(f, 176, 150, 190)}px;font-size:${pick(f, 34, 31, 38)}px">${lines(d.body)}</p>
${logo(a, pick(f, 190, 170, 200), `right:72px;bottom:${f.bottom}px`)}
<div class="contact abs" style="left:72px;bottom:${f.bottom + 24}px">${WA}<span>${WHATSAPP_DISPLAY}</span></div>`;
  },

  /** All vehicles, each with its name. */
  filo(d, f, a, _v, all) {
    const n = all.length;
    const story = f === FORMATS.story;
    const top = pick(f, 372, 300, 560), bottom = f.height - f.bottom - pick(f, 96, 84, 90);
    const cell = (bottom - top) / Math.ceil(n / (story ? 1 : 2));
    const items = all.map((v, i) => {
      if (story) {
        const y = top + cell * i;
        return `${car(a, v.slug, { w: 420, cx: 812, ground: y + cell - 22, line: null })}
<div class="abs" style="left:72px;top:${y + cell / 2 - 26}px;font-size:40px;font-weight:600">${esc(v.name)}</div>`;
      }
      const cx = i % 2 ? 790 : 290, y = top + cell * Math.floor(i / 2);
      return `${car(a, v.slug, { w: pick(f, 420, 350, 0), cx, ground: y + cell - pick(f, 96, 78, 0), line: null })}
<div class="abs" style="left:${cx - 218}px;width:436px;text-align:center;top:${y + cell - pick(f, 72, 60, 0)}px;font-size:32px;font-weight:600">${esc(v.name)}</div>`;
    }).join("");
    return `${items}<h1 class="abs" style="left:72px;width:720px;top:${f.top}px;font-size:${pick(f, 88, 76, 92)}px">${lines(d.headline)}</h1>
${logo(a, pick(f, 180, 160, 190), `right:72px;top:${f.top}px`)}
<div class="line" style="left:0;width:192px;top:${pick(f, 300, 250, 508)}px"></div>
${contact(d, `bottom:${f.bottom}px`)}`;
  },

  /** Two vehicles, one above the other. */
  ikili(d, f, a, _v, all) {
    const [p, q] = d.vehicles.map((s) => all.find((v) => v.slug === s));
    const w = pick(f, 640, 500, 720);
    const g1 = pick(f, 690, 545, 890), g2 = pick(f, 1130, 895, 1390);
    const tag = (v, y, side) => `<div class="abs" style="${side}:72px;top:${y}px;font-size:36px;font-weight:600;line-height:1.25;text-align:${side}">${esc(v.brand)}<br>${esc(v.model)}</div>`;
    return `${car(a, p.slug, { w, cx: 1080 - 40 - w / 2, ground: g1, line: null })}${car(a, q.slug, { w, cx: 40 + w / 2, ground: g2, line: null })}
<h1 class="abs" style="left:72px;right:72px;top:${f.top}px;font-size:${pick(f, 88, 76, 92)}px">${lines(d.headline)}</h1>
${tag(p, g1 - pick(f, 150, 130, 170), "left")}${tag(q, g2 - pick(f, 150, 130, 170), "right")}
${logo(a, 180, `right:72px;top:${f.top}px`)}${contact(d, `bottom:${f.bottom}px`)}
<div class="line" style="left:0;width:192px;top:${f.top + pick(f, 88, 76, 92) * 1.06 * d.headline.split("\n").length + 28}px"></div>`;
  },

  /** Brand statement: the logo over the horizon field. */
  marka(d, f, a) {
    const w = pick(f, 540, 440, 600), y = pick(f, 1010, 820, 1250), t = pick(f, 150, 90, 380);
    const h = pick(f, 80, 68, 80), ht = t + w * 0.58 + pick(f, 130, 90, 130);
    return `${horizon(f, y)}<div class="line" style="left:0;right:0;top:${y}px"></div>
${logo(a, w, `left:${(1080 - w) / 2}px;top:${t}px`)}
<h1 class="abs" style="left:72px;right:72px;text-align:center;top:${ht}px;font-size:${h}px">${lines(d.headline)}</h1>
<p class="abs" style="left:120px;right:120px;text-align:center;top:${ht + h * 2.12 + 28}px;font-size:${pick(f, 34, 30, 38)}px">${lines(d.body)}</p>`;
  },

  /** How renting works. A real sequence, so it is numbered. */
  adimlar(d, f, a) {
    const top = pick(f, 390, 320, 600), row = pick(f, 236, 186, 270);
    return `<h1 class="abs" style="left:72px;right:280px;top:${f.top}px;font-size:${pick(f, 88, 76, 86)}px">${lines(d.headline)}</h1>
${logo(a, pick(f, 170, 170, 190), `right:72px;top:${f.top}px`)}
${d.steps.map(([t, s], i) => `<div class="abs" style="left:72px;right:72px;top:${top + i * row}px;border-top:1px solid var(--rule);padding-top:30px;display:flex">
<div style="width:150px;font-family:Archivo;font-stretch:125%;font-weight:500;font-size:72px;line-height:1">${i + 1}</div><div style="flex:1"><b style="font-size:42px;font-weight:600;line-height:1.3;display:block">${esc(t)}</b><p style="font-size:${pick(f, 34, 31, 37)}px;margin-top:8px">${esc(s)}</p></div></div>`).join("")}
<div class="line" style="left:0;right:0;bottom:${f.bottom + 88}px"></div>
${contact(d, `bottom:${f.bottom}px`)}`;
  },

  /** The message a customer can send, written out. */
  mesaj(d, f, a, v) {
    const y = pick(f, 372, 300, 640);
    return `${car(a, v.slug, { w: pick(f, 760, 560, 860), cx: pick(f, 640, 740, 600), ground: pick(f, 1140, 900, 1440), line: null })}
<h1 class="abs" style="left:72px;right:280px;top:${f.top}px;font-size:${pick(f, 88, 76, 92)}px">${lines(d.headline)}</h1>
${logo(a, pick(f, 170, 170, 190), `right:72px;top:${f.top}px`)}
<div class="abs" style="left:72px;width:800px;top:${y}px;background:#F4F1EA;color:#0B0B0D;padding:36px 40px;font-size:${pick(f, 40, 36, 44)}px;line-height:1.4;font-weight:600">${esc(d.message)}</div>
<div class="line" style="left:0;right:0;bottom:${f.bottom + 88}px"></div>
${contact(d, `bottom:${f.bottom}px`)}`;
  },

  /** Ivory page with one framed photo. */
  acik(d, f, a) {
    const ph = pick(f, 700, 500, 820), top = f.top + (f === FORMATS.story ? 0 : 0);
    return `<div class="shot" style="left:0;right:72px;top:${top}px;height:${ph}px"><img src="${a(`fotograflar/${d.photo}.webp`)}" style="object-position:${d.focus ?? "50% 60%"}"></div>
<h1 class="abs" style="left:72px;right:72px;top:${top + ph + 52}px;font-size:${pick(f, 100, 84, 112)}px">${lines(d.headline)}</h1>
${logo(a, pick(f, 190, 170, 210), `right:72px;bottom:${f.bottom}px`)}
<div class="contact abs" style="left:72px;bottom:${f.bottom + 30}px">${WA}<span>${WHATSAPP_DISPLAY}</span></div>`;
  },

  /** Contact: the number is the picture. */
  iletisim(d, f, a) {
    const y = pick(f, 560, 430, 820);
    return `${horizon(f, y + pick(f, 330, 280, 380), f.height - f.bottom - 90)}${logo(a, pick(f, 200, 180, 230), `left:72px;top:${f.top}px`)}
<h1 class="abs" style="left:72px;right:60px;top:${y}px;font-size:${pick(f, 132, 124, 140)}px;white-space:nowrap">+90 561<br>611 92 28</h1>
<div class="line" style="left:0;right:0;top:${y + pick(f, 330, 280, 380)}px"></div>
<p class="abs" style="left:72px;width:820px;top:${y - pick(f, 150, 120, 170)}px;font-size:${pick(f, 46, 42, 52)}px;color:inherit">${lines(d.body)}</p>
<div class="contact abs" style="left:72px;right:72px;bottom:${f.bottom}px">${WA}<span style="font-size:36px">${esc(d.cta)}</span></div>`;
  },

  /** A question with clear space for the poll or question sticker. */
  soru(d, f, a, v) {
    return `${car(a, v.slug, { w: fit(v.slug, 960, 930, 1500), cx: 540, ground: 1500, line: 0.4 })}
${logo(a, 220, `left:72px;top:${f.top}px`)}
<h1 class="abs" style="left:72px;right:72px;top:430px;font-size:92px">${lines(d.headline)}</h1>`;
  },

  /** Empty offer template. The dashed fields must be filled before publishing. */
  teklif(d, f, a, v) {
    const slot = (t, s) => `<div style="border:2px dashed rgba(244,241,234,.45);padding:18px 24px;${s}">${esc(t)}</div>`;
    return `${car(a, v.slug, { w: 860, cx: 540, ground: 1110, line: 0.42 })}${logo(a, 220, `left:72px;top:${f.top}px`)}
<div class="abs" style="left:72px;right:72px;top:1170px;font-family:Archivo;font-stretch:125%;font-weight:500;font-size:68px;line-height:1.1">${slot(d.headline, "")}</div>
<div class="abs" style="left:72px;right:72px;top:1310px;font-size:34px;line-height:1.35">${slot(d.body, "")}</div>
${contact(d, `bottom:${f.bottom}px`)}`;
  },

  /** Highlight cover: everything inside the circle Instagram cuts out. */
  kapak(d, f, a) {
    if (d.icon === "logo") return logo(a, 560, `left:260px;top:${(1080 - 560 * 1536 / 2650) / 2}px`);
    const icon = d.icon === "whatsapp" ? WA.replace('class="wa"', 'width="300" height="300"') :
      `<svg width="380" height="380" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linejoin="miter" stroke-linecap="square">${ICONS[d.icon]}</svg>`;
    return `<div class="abs" style="inset:0 0 40px;display:flex;align-items:center;justify-content:center">${icon}</div><div class="line" style="left:440px;width:200px;top:770px;height:6px"></div>`;
  },

  /** Profile picture. */
  profil(d, f, a) {
    return logo(a, 800, `left:140px;top:${(1080 - 800 * 1536 / 2650) / 2}px`);
  },
};

export const LAYOUT_NAMES = Object.keys(LAYOUTS);

export function renderDesign(design, { vehicles, format = design.format, asset = (p) => p }) {
  const f = FORMATS[format];
  const v = vehicles.find((x) => x.slug === design.vehicle);
  return {
    width: f.width,
    height: f.height,
    css: base(f, design.theme),
    html: `<div class="d" lang="tr">${LAYOUTS[design.layout](design, f, asset, v, vehicles)}</div>`,
  };
}

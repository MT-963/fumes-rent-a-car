/** Writes captions/captions.md and studio-presets.json from the texts below. node araclar/captions.mjs */
import { writeFile, readFile } from "node:fs/promises";
import { whatsappLink } from "../kaynak/sablonlar.mjs";
import { kampanyalar } from "../kaynak/tasarimlar.mjs";

const root = new URL("..", import.meta.url);
const vehicles = JSON.parse(await readFile(new URL("kaynak/araclar.json", root), "utf8"));
const name = (slug) => vehicles.find((v) => v.slug === slug).name;
const CTA = "📲 WhatsApp: +90 561 611 92 28";
const TAGS = "#FUMES #FumesRentACar #araçkiralama #rentacar";

const post = {
  "01-marka-tanitimi": "Yolculuğunuz FUMES ile başlıyor.\n\nAraç kiralamanın sade ve anlaşılır olması gerektiğine inanıyoruz. Aklınızdaki aracı bize yazın, detayları birlikte konuşalım.",
  "02-filomuz": "Filomuzla tanışın: Renault Duster, Dacia Sandero Stepway, Hyundai Bayon ve Citroën C5 Aircross.\n\nHangisi sizin planınıza daha yakın? Yorumlarda söyleyin, detayları WhatsApp’tan iletelim.",
  "03-renault-duster": "Karakteri ilk bakışta belli: Renault Duster.\n\n2026 model, otomatik vites, benzinli, 5 kişilik. Kiralama detayları için bize yazın.",
  "04-direksiyon-sizde": "Direksiyon sizde, manzara da öyle.\n\nRenault Duster’ın kabinine bir göz atın. Merak ettiğiniz her detayı WhatsApp’tan sorabilirsiniz.",
  "05-hyundai-bayon": "Bir bakışta Bayon.\n\n2026 model Hyundai Bayon, otomatik vites ve benzinli. Kiralama detayları için bize yazın.",
  "06-uc-adimda-kiralama": "Araç kiralamak için üç adım yeter:\n\n1. Aracınızı seçin.\n2. WhatsApp’tan bize yazın.\n3. Kiralama koşullarını birlikte netleştirelim.",
  "07-dacia-sandero": "Sade, pratik, Sandero Stepway.\n\n2026 model Dacia Sandero Stepway, otomatik vites, benzinli ve 5 kişilik. Kiralama detayları için bize yazın.",
  "08-bir-mesajla-baslayin": "Bir mesajla başlayın.\n\nİlgilendiğiniz aracı ve planınızı yazın, size detaylı bilgi verelim.",
  "09-citroen-c5-aircross": "Işığından tanırsınız: Citroën C5 Aircross.\n\n2026 model, otomatik vites, hibrit. Kiralama detayları için bize yazın.",
  "10-arka-koltuk": "Arkada da yer var.\n\nHyundai Bayon ile yol, birlikte daha keyifli. Bir sonraki yolculuğunuzda yanınızda kim olsun? Etiketleyin.",
  "11-suv-secenekleri": "SUV mu arıyorsunuz? İki seçeneğimiz var.\n\nRenault Duster: 2026 model, otomatik, benzinli.\nCitroën C5 Aircross: 2026 model, otomatik, hibrit.\n\nSiz hangisini seçerdiniz?",
  "12-yol-sizin": "Yol sizin. Araç bizden.\n\nNereye gideceğinize siz karar verin, size uygun aracı birlikte bulalım.",
};

const campaign = {
  "renault-duster": "Rotanızı siz çizin.\n\nBazen en güzel yer, plansız verdiğiniz molada çıkar karşınıza. 2026 model, otomatik vitesli Renault Duster ile yola çıkmak için bize yazın.",
  "dacia-sandero": "Şehrin temposuna ayak uydurun.\n\nHafta içi işler, hafta sonu kaçamaklar. Otomatik vitesli, 5 kişilik Dacia Sandero Stepway hakkında bilgi almak için bize yazın.",
  "hyundai-bayon": "Şehirden çıkın, keyfini sürün.\n\nOtomatik vitesli Hyundai Bayon ile hafta sonu planınızı biraz daha uzağa taşıyın. Detaylar bir mesaj uzağınızda.",
  "citroen-c5-aircross": "Varış kadar yolculuk da güzel.\n\nHibrit ve otomatik vitesli Citroën C5 Aircross ile uzun yola konforla çıkın. Kiralama detayları için bize yazın.",
};
const tag = (slug) => `#${name(slug).replace(/[\s-]/g, "")}`;

const story = [
  ["01-marka", "Bağlantı çıkartması: genel WhatsApp bağlantısı."],
  ["02-filomuz", "Bağlantı çıkartması: genel WhatsApp bağlantısı."],
  ["03-one-cikan-arac", "Bağlantı çıkartması: Citroën C5 Aircross WhatsApp bağlantısı."],
  ["04-yeni-arac-duyurusu", "Yalnızca filoya gerçekten yeni bir araç katıldığında paylaşın."],
  ["05-soru-cikartmasi", "Başlığın altındaki boşluğa Instagram’ın soru veya anket çıkartmasını ekleyin."],
  ["06-whatsapp-iletisim", "Bağlantı çıkartması: genel WhatsApp bağlantısı."],
  ["07-uc-adimda-kiralama", "Bağlantı çıkartması: genel WhatsApp bağlantısı."],
  ["08-suv-secenekleri", "Anket çıkartması ekleyebilirsiniz: Duster / C5 Aircross."],
  ["09-direksiyon-sizde", "Bağlantı çıkartması: Renault Duster WhatsApp bağlantısı."],
  ["10-bilgi-alin", "Bağlantı çıkartması: Renault Duster WhatsApp bağlantısı."],
];

const block = (t) => "```text\n" + t + "\n```\n";
const slugs = vehicles.map((v) => v.slug);
const md = `# FUMES: Instagram ve WhatsApp metinleri

## Profil

Ad: FUMES RENT A CAR | Araç Kiralama

${block("Araç kiralama\nDuster · Sandero Stepway · Bayon · C5 Aircross\nBilgi ve kiralama için WhatsApp’tan yazın\n+90 561 611 92 28")}
Profil bağlantısı: ${whatsappLink()}

## WhatsApp bağlantıları

- Genel: ${whatsappLink()}
${slugs.map((s) => `- ${name(s)}: ${whatsappLink(name(s))}`).join("\n")}

## Araç kampanyaları

${slugs.map((s) => `### ${name(s)}\n\n${block(`${campaign[s]}\n\n${CTA}\n\n${TAGS} ${tag(s)}`)}\nWhatsApp çağrısı: WhatsApp’tan bilgi alın\nBağlantı: ${whatsappLink(name(s))}\n`).join("\n")}
## Instagram gönderileri

${Object.entries(post).map(([k, t]) => `### ${k}\n\n${block(`${t}\n\n${CTA}\n\n${TAGS}${slugs.filter((s) => k.includes(s)).map((s) => " " + tag(s)).join("")}`)}`).join("\n")}
## Story notları

${story.map(([k, t]) => `- **${k}**: ${t}`).join("\n")}
`;
await writeFile(new URL("captions/captions.md", root), md);

const layouts = { "renault-duster": "showcase", "dacia-sandero": "editorial", "hyundai-bayon": "showcase", "citroen-c5-aircross": "specs" };
const general = [
  ["genel-yol-sizin", "Yol sizin. Araç bizden.", "editorial", "Nereye gideceğinize siz karar verin, size uygun aracı birlikte bulalım.", post["12-yol-sizin"]],
  ["genel-bir-mesajla", "Bir mesajla başlayın.", "inquiry", "İlgilendiğiniz aracı ve planınızı yazın, detayları birlikte konuşalım.", post["08-bir-mesajla-baslayin"]],
];
const presets = [
  ...slugs.map((s) => {
    const d = kampanyalar.find((k) => k.vehicle === s && k.format === "post");
    return { id: `kampanya-${s}`, name: `${name(s)} kampanyası`, vehicle_slug: s, layout: layouts[s], headline: d.headline.replace("\n", " "), text: d.body, cta: "WhatsApp’tan bilgi alın", caption: `${campaign[s]}\n\n${CTA}\n\n${TAGS} ${tag(s)}` };
  }),
  ...general.map(([id, headline, layout, text, c]) => ({ id, name: headline.replace(/\.$/, ""), vehicle_slug: null, layout, headline, text, cta: "WhatsApp’tan bilgi alın", caption: `${c}\n\n${CTA}\n\n${TAGS}` })),
];
for (const p of presets) if (p.headline.length > 60 || p.text.length > 140 || p.cta.length > 40) throw new Error(`too long: ${p.id}`);
await writeFile(new URL("studio-presets.json", root), JSON.stringify(presets, null, 2) + "\n");

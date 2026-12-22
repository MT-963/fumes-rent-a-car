/** Every FUMES design: which template it uses and its Turkish text. Edit text here, then export again. */

const ADIMLAR = [
  ["Aracınızı seçin", "Filomuzu inceleyin, size uygun aracı belirleyin."],
  ["WhatsApp’tan yazın", "Aracın adını ve planınızı bize iletin."],
  ["Detayları netleştirelim", "Kiralama koşullarını birlikte konuşalım."],
];

export const postlar = [
  { file: "01-marka-tanitimi", layout: "marka", headline: "Yolculuğunuz\nFUMES ile başlıyor.", body: "Araç kiralamada sade, açık ve özenli bir deneyim." },
  { file: "02-filomuz", layout: "filo", headline: "Filomuzla\ntanışın." },
  { file: "03-renault-duster", layout: "yakin", vehicle: "renault-duster", headline: "Karakteri\nilk bakışta belli.", body: "Detaylar için WhatsApp’tan yazın." },
  { file: "04-direksiyon-sizde", layout: "kabin", photo: "renault-duster-2", focus: "38% 50%", headline: "Direksiyon sizde.", body: "Renault Duster’ın kabininden, yolun en güzel yerinden." },
  { file: "05-hyundai-bayon", layout: "yakin", vehicle: "hyundai-bayon", headline: "Bir bakışta\nBayon.", body: "Detaylar için WhatsApp’tan yazın." },
  { file: "06-uc-adimda-kiralama", layout: "adimlar", theme: "graphite", headline: "Üç adımda\naraç kiralama.", steps: ADIMLAR },
  { file: "07-dacia-sandero", layout: "yakin", vehicle: "dacia-sandero", headline: "Sade, pratik,\nSandero Stepway.", body: "Detaylar için WhatsApp’tan yazın." },
  { file: "08-bir-mesajla-baslayin", layout: "mesaj", vehicle: "citroen-c5-aircross", headline: "Bir mesajla\nbaşlayın.", message: "Merhaba, Citroën C5 Aircross aracı hakkında bilgi almak istiyorum." },
  { file: "09-citroen-c5-aircross", layout: "yakin", vehicle: "citroen-c5-aircross", headline: "Işığından\ntanırsınız.", body: "Detaylar için WhatsApp’tan yazın." },
  { file: "10-arka-koltuk", layout: "kabin", photo: "hyundai-bayon-3", focus: "62% 50%", headline: "Arkada da yer var.", body: "Hyundai Bayon ile yol, birlikte daha keyifli." },
  { file: "11-suv-secenekleri", layout: "ikili", vehicles: ["renault-duster", "citroen-c5-aircross"], headline: "SUV mu\narıyorsunuz?" },
  { file: "12-yol-sizin", layout: "acik", theme: "ivory", photo: "renault-duster-1", focus: "52% 60%", headline: "Yol sizin.\nAraç bizden." },
].map((d) => ({ format: "post", ...d }));

export const kampanyalar = [
  { vehicle: "renault-duster", headline: "Rotanızı\nsiz çizin.", body: "Şehirden sahile, planınız size ait.", status: "Yeni bir rota mı planlıyorsunuz?" },
  { vehicle: "dacia-sandero", headline: "Şehrin temposuna\nayak uydurun.", body: "Günlük işler ve hafta sonu kaçamakları için.", status: "Günlük planlarınıza pratik bir eşlikçi." },
  { vehicle: "hyundai-bayon", headline: "Şehirden çıkın,\nkeyfini sürün.", body: "Şehir içinde de uzun yolda da rahat bir sürüş.", status: "Hafta sonu için planınız var mı?" },
  { vehicle: "citroen-c5-aircross", headline: "Varış kadar\nyolculuk da güzel.", body: "Uzun yola konforla çıkın.", status: "Uzun yola konforla çıkmak isteyenlere." },
].flatMap(({ vehicle, headline, body, status }) => [
  { folder: vehicle, file: `${vehicle}-instagram-post`, format: "post", layout: "kampanya", vehicle, headline, body },
  { folder: vehicle, file: `${vehicle}-instagram-kare`, format: "kare", layout: "kampanya", vehicle, headline, body },
  { folder: vehicle, file: `${vehicle}-instagram-story`, format: "story", layout: "kampanya", vehicle, headline, body },
  { folder: vehicle, file: `${vehicle}-whatsapp-durum`, format: "story", layout: "durum", vehicle, body: status, cta: "Bilgi almak için bu duruma yanıt yazın" },
]);

export const storyler = [
  { file: "01-marka", layout: "marka", headline: "Yolculuğunuz\nFUMES ile başlıyor.", body: "Araçlarımızı inceleyin, bize WhatsApp’tan yazın." },
  { file: "02-filomuz", layout: "filo", headline: "Filomuzla tanışın." },
  { file: "03-one-cikan-arac", layout: "yakin", vehicle: "citroen-c5-aircross", headline: "Işığından\ntanırsınız.", body: "Detaylar için bize yazın." },
  { file: "04-yeni-arac-duyurusu", layout: "kampanya", vehicle: "hyundai-bayon", headline: "Filomuzda\nyeni bir araç.", body: "Detaylı bilgi için bizimle iletişime geçin." },
  { file: "05-soru-cikartmasi", layout: "soru", vehicle: "dacia-sandero", headline: "Bu hafta sonu\nrota neresi?" },
  { file: "06-whatsapp-iletisim", layout: "iletisim", body: "Aklınızdaki aracı sorun,\ndetayları birlikte konuşalım.", cta: "WhatsApp’tan yazın" },
  { file: "07-uc-adimda-kiralama", layout: "adimlar", theme: "graphite", headline: "Üç adımda\naraç kiralama.", steps: ADIMLAR },
  { file: "08-suv-secenekleri", layout: "ikili", vehicles: ["renault-duster", "citroen-c5-aircross"], headline: "SUV mu\narıyorsunuz?" },
  { file: "09-direksiyon-sizde", layout: "kabin", photo: "renault-duster-2", focus: "36% 50%", headline: "Direksiyon sizde.", body: "Renault Duster’ın kabininden, yolun en güzel yerinden." },
  { file: "10-bilgi-alin", layout: "mesaj", vehicle: "renault-duster", headline: "Bir mesajla\nbaşlayın.", message: "Merhaba, Renault Duster aracı hakkında bilgi almak istiyorum." },
].map((d) => ({ format: "story", ...d }));

export const durumlar = [
  { file: "01-genel-iletisim", layout: "iletisim", body: "Araç mı kiralayacaksınız?\nBize buradan yazabilirsiniz.", cta: "Bu duruma yanıt yazın" },
  { file: "02-filomuz", layout: "filo", headline: "Hangi araç\nsize uygun?", cta: "Bu duruma yanıt yazın" },
  { file: "03-yol-sizin", layout: "acik", theme: "ivory", photo: "hyundai-bayon-1", focus: "50% 60%", headline: "Yol sizin.\nAraç bizden." },
].map((d) => ({ format: "story", ...d }));

/** Not for publishing as is: the dashed fields wait for a real, approved offer. */
export const bosSablonlar = [
  { file: "ozel-teklif-sablonu", format: "story", layout: "teklif", vehicle: "renault-duster", headline: "Teklif başlığı", body: "Koşullar ve geçerlilik tarihi" },
];

export const kapaklar = [
  ["araclarimiz", "car"], ["suv", "suv"], ["crossover", "crossover"],
  ["nasil-kiralanir", "steps"], ["iletisim", "whatsapp"], ["hakkimizda", "logo"],
].map(([file, icon]) => ({ file, format: "kare", layout: "kapak", theme: icon === "logo" ? "dark" : "graphite", icon }));

export const profil = [{ file: "profil-fotografi", format: "kare", layout: "profil" }];

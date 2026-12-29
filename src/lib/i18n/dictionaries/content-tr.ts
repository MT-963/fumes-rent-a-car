const content = {
  nav: { services: "Hizmetlerimiz", explore: "Karadeniz'i Keşfet", blog: "Blog", faq: "Sık Sorulan Sorular", compare: "Araç Karşılaştır", find: "Aracımı Bul", gallery: "Galeri", main: "Ana menü", mobile: "Mobil menü", breadcrumb: "Sayfa konumu" },
  common: { search: "Ara", all: "Tümü", clear: "Temizle", previous: "Önceki", next: "Sonraki", page: "Sayfa {n} / {total}", photo: "Fotoğraf", askWhatsapp: "WhatsApp'tan sorun", noResults: "Aramanıza uyan sonuç yok.", preview: "Önizleme: bu sayfayı yalnızca yöneticiler görür." },
  faq: {
    title: "Sık sorulan sorular", description: "Araç kiralama, teslimat, belgeler ve yolculukla ilgili kısa cevaplar.", search: "Sorularda ara", categories: "Soru kategorileri",
    homeTitle: "Merak edilenler", all: "Tüm soruları gör", ctaTitle: "Sorunuzun cevabı burada yok mu?", ctaText: "WhatsApp'tan yazın, size özel olarak cevaplayalım.", results: "{n} soru",
  },
  services: { title: "Hizmetlerimiz", description: "Kiralama sürecinde size sunduklarımız. Koşulların tamamını teslimattan önce birlikte netleştiririz.", homeTitle: "Teslimattan iadeye yanınızdayız", all: "Tüm hizmetler", ask: "Bu hizmeti sorun" },
  blog: {
    title: "Karadeniz yol rehberi", description: "Araç kiralama, rotalar ve gezi noktaları hakkında kaynaklarıyla hazırlanmış yazılar.", homeTitle: "Yola çıkmadan okuyun", all: "Tüm yazılar",
    search: "Yazılarda ara", categories: "Yazı kategorileri", minutes: "{n} dk okuma", published: "Yayın", updated: "Güncelleme", featured: "Öne çıkan yazı", read: "Yazıyı oku", results: "{n} yazı",
    toc: "Bu yazıda", share: "Paylaş", copyLink: "Bağlantıyı kopyala", copied: "Bağlantı kopyalandı", faqs: "Kısa cevaplar", sources: "Kaynaklar", verified: "Bilgiler en son {date} tarihinde kontrol edildi.",
    related: "Bunları da okuyun", destinations: "Bu yazıdaki yerler", vehicles: "Bu yolculuk için araçlar", vehiclesNote: "Araç seçimi yol, hava ve yolcu sayısına göre değişir. Emin değilseniz bize sorun.",
    ctaTitle: "Yolculuğunuz için araç mı arıyorsunuz?", ctaText: "Tarihlerinizi ve kaç kişi olduğunuzu yazın, uygun aracı birlikte seçelim.", tags: "Etiketler",
  },
  destinations: {
    title: "Karadeniz'i keşfedin", description: "Trabzon, Rize ve çevresinde araçla gidilebilecek yerler; mesafeler, yollar ve en uygun mevsimlerle.", homeTitle: "Karadeniz'de nereye gidilir?", all: "Tüm yerler",
    distance: "Karayolu mesafesi", km: "yaklaşık {n} km", duration: "Sürüş süresi", hours: "{h} sa", minutes: "{m} dk", from: "Başlangıç: {place}", season: "En uygun mevsim", road: "Yol durumu", suitable: "Uygun araç tipi", map: "Google Haritalar'da aç", distanceNote: "Süreler trafik, hava ve mevsime göre değişir.",
    tips: "Öneriler", gallery: "Fotoğraflar", vehicles: "Bu rota için araçlar", articles: "İlgili yazılar", others: "Diğer yerler", source: "Mesafe kaynağı",
    ctaTitle: "{place} için araç kiralayın", ctaText: "Aracı nereden ve ne zaman almak istediğinizi yazın, ayrıntıları birlikte netleştirelim.", facts: "Yola çıkmadan",
    note: "Bu sayfa bir gezi önerisidir; bu noktada şubemiz bulunduğu anlamına gelmez.",
  },
  compare: {
    title: "Araç karşılaştırma", description: "İki veya üç aracı yan yana inceleyin.", add: "Karşılaştırmaya ekle", added: "Karşılaştırmada", remove: "Karşılaştırmadan çıkar", clear: "Listeyi temizle", open: "Karşılaştır", choose: "Araç ekleyin", max: "En fazla 3 araç karşılaştırabilirsiniz.",
    differences: "Yalnızca farkları göster", onlyDifferent: "Seçtiğiniz araçların kayıtlı bilgileri aynı.", unknown: "Belirtilmemiş", empty: "Karşılaştırmak için en az iki araç seçin.", selected: "{n} araç seçildi", tray: "Karşılaştırma listesi", equipment: "Donanım", specs: "Özellik", differs: "Farklı",
  },
  find: {
    title: "Aracımı bul", description: "Altı kısa soruya cevap verin, filomuzdaki en uygun araçları gösterelim.", homeTitle: "Hangi araç size uygun?", homeText: "Kaç kişi olduğunuzu, bagajınızı ve rotanızı söyleyin; filomuzdan size uyan aracı bulalım.", start: "Soruları cevapla", step: "Soru {n} / {total}", back: "Geri", next: "Devam", result: "Sonuçları göster", restart: "Baştan başla",
    questions: { passengers: "Kaç kişi yolculuk edeceksiniz?", luggage: "Kaç parça bagajınız var?", journey: "Nasıl bir yolculuk planlıyorsunuz?", category: "Tercih ettiğiniz araç tipi var mı?", transmission: "Hangi vites tipini istersiniz?", priority: "Sizin için en önemlisi hangisi?" },
    journeys: { city: "Şehir içi", highway: "Uzun yol", mountain: "Yaylalar ve dağ yolları", mixed: "Hepsinden biraz" },
    priorities: { economy: "Yakıt tüketimi", comfort: "Konfor", family: "Aile yolculuğu", luggage: "Bagaj alanı", suv: "SUV", city: "Şehirde kolay kullanım" },
    noPreference: "Fark etmez", passengersValue: "{n} kişi", luggageValue: "{n} parça", more: "{n} veya daha fazla",
    best: "Size en uygun araç", others: "Diğer seçenekler", why: "Neden bu araç?", check: "Bize sorun", none: "Kayıtlı bilgilere göre bu kişi sayısına uyan aracımız görünmüyor.", noneText: "WhatsApp'tan yazın, seçenekleri birlikte değerlendirelim.",
    disclaimer: "Öneri, araçlarımızın kayıtlı özelliklerine göre yapılır. Tarihleriniz için müsaitlik WhatsApp'ta netleşir.",
    reasons: { bags: "Bagaj: {bags}", capacity: "{n} kişilik", category: "{category} tercihinize uyuyor", transmission: "{transmission} vites", hybrid: "Hibrit motor, dur-kalk trafikte daha az yakıt harcamaya yardımcı olur", suvMountain: "Yüksek yapısı yayla yollarında avantaj sağlar", compactCity: "Boyutu şehir içinde ve park ederken rahatlık sağlar", suvFamily: "SUV gövdesi aile ve eşyalar için uygundur", suvComfort: "SUV gövdesi uzun yolda ferah bir oturuş sunar", ac: "Klimalı", luggage: "{n} L bagaj hacmi" },
    warnings: { bags: "Bagaj kapasitesi: {bags}. Seçtiğiniz sayı bunu aşıyor, uygunluğunu bize sorun.", capacity: "Koltuk sayısı sitemizde kayıtlı değil. {n} kişi için uygunluğunu bize sorun.", luggage: "Bagaj hacmi kayıtlı değil. {n} parça bagaj için yer olup olmadığını bize sorun.", category: "Seçtiğiniz araç tipinden farklı", transmission: "Vites tipi tercihinizden farklı" },
  },
  offers: { title: "Kampanyalar", description: "Şu anda geçerli kampanyalarımız.", homeTitle: "Güncel kampanyalar", until: "{date} tarihine kadar", discount: "%{n} indirim", terms: "Kampanya koşulları", vehicles: "Kampanyadaki araçlar", ask: "Kampanyayı sorun" },
  reviews: { asOf: "{date} itibarıyla", google: { few: "Google yorumu", many: "Google yorumu", other: "Google yorumu" }, homeTitle: "Müşterilerimiz ne diyor?", rating: "5 üzerinden {n}", source: { direct: "Bize iletildi", google: "Google yorumu", whatsapp: "WhatsApp", instagram: "Instagram", other: "Müşteri yorumu" }, viewSource: "Yorumun kaynağı", language: "{lang} yazıldı", languages: { tr: "Türkçe", ar: "Arapça", en: "İngilizce" } },
  gallery: { title: "Galeri", description: "Araçlarımız ve Karadeniz yollarından fotoğraflar.", categories: "Galeri kategorileri", open: "Fotoğrafı büyüt: {alt}", video: "Videoyu aç", close: "Kapat", next: "Sonraki fotoğraf", previous: "Önceki fotoğraf" },
  whatsapp: {
    faq: "Merhaba, araç kiralama hakkında bir sorum var.", services: "Merhaba, hizmetleriniz hakkında bilgi almak istiyorum.", service: "Merhaba, \"{service}\" hizmetiniz hakkında bilgi almak istiyorum.",
    blog: "Merhaba, gezi planım için araç kiralamak istiyorum.", post: "Merhaba, sitenizde \"{title}\" yazısını okudum. Araç kiralama hakkında bilgi almak istiyorum.",
    destinations: "Merhaba, Karadeniz gezim için araç kiralamak istiyorum.", destination: "Merhaba, {place} gezisi için araç kiralamak istiyorum. Uygun araçlar hakkında bilgi alabilir miyim?",
    offers: "Merhaba, güncel kampanyalarınız hakkında bilgi almak istiyorum.", offer: "Merhaba, \"{title}\" kampanyanız hakkında bilgi almak istiyorum.",
    compare: "Merhaba, araçlarınızı karşılaştırıyorum ve yardımınızı istiyorum.", compareVehicles: "Merhaba, şu araçlar arasında kaldım: {vehicles}. Seçmeme yardımcı olur musunuz?", gallery: "Merhaba, araçlarınız hakkında bilgi almak istiyorum.",
    find: "Merhaba, bana uygun bir araç arıyorum.", findResult: "Merhaba, sitenizde aracımı buldum: {vehicle}.\nYolcu: {passengers}\nBagaj: {luggage}\nYolculuk: {journey}\nAraç tipi: {category}\nVites: {transmission}\nÖncelik: {priority}\nBu araç tarihlerim için müsait mi?",
    findNone: "Merhaba, size uygun aracı soruyorum.\nYolcu: {passengers}\nBagaj: {luggage}\nYolculuk: {journey}\nAraç tipi: {category}\nVites: {transmission}\nÖncelik: {priority}",
  },
};
export default content;
type Loosen<T> = T extends string ? string : { [K in keyof T]: Loosen<T[K]> };
export type ContentDictionary = Loosen<typeof content>;

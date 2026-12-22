const cms = {
  groups: { fleet: "Filo", content: "İçerik", marketing: "Pazarlama", settings: "Ayarlar" },
  nav: { analytics: "İstatistikler", pages: "Ana sayfa ve sayfalar", media: "Medya kütüphanesi", library: "Hazır içerikler", company: "Şirket", contact: "İletişim ve WhatsApp", social: "Sosyal medya", seo: "SEO ve diller" },
  collections: {
    faq: { title: "Sık sorulan sorular", subtitle: "SSS sayfasında ve ana sayfada gösterilen soru ve cevaplar.", add: "Yeni soru" },
    services: { title: "Hizmetler", subtitle: "Yalnızca onaylanmış hizmetleri yayınlayın. Öne çıkanlar ana sayfa fotoğrafının altında da görünür.", add: "Yeni hizmet" },
    blog: { title: "Blog", subtitle: "Üç dilde yazılar; taslak, zamanlama ve kaynaklarla.", add: "Yeni yazı" },
    destinations: { title: "Gezi noktaları", subtitle: "Doğu Karadeniz'de gezilecek yerler.", add: "Yeni gezi noktası" },
    offers: { title: "Kampanyalar", subtitle: "Sitede gösterilen kampanyalar. Bitiş tarihinden sonra kendiliğinden kalkar.", add: "Yeni kampanya" },
    reviews: { title: "Yorumlar", subtitle: "Yalnızca gerçek müşteri yorumları. Yayında yorum yoksa bölüm gizli kalır.", add: "Yeni yorum" },
    gallery: { title: "Galeri", subtitle: "Fotoğraflar ve video bağlantıları. Kategorisi olanlar galeri sayfasında görünür.", add: "Yeni fotoğraf" },
    "content-categories": { title: "İçerik kategorileri", subtitle: "SSS, blog ve galeri kategorileri ile blog etiketleri.", add: "Yeni kategori" },
  },
  list: {
    publishReady: "Yayına hazır olanları yayınla ({n})", publishReadyText: "İnceleme durumu \"Yayına hazır\" olan {n} içerik sitede yayınlanacak.", publishedCount: "{n} içerik yayınlandı.",
    search: "Ara…", empty: "Henüz bir şey yok.", noMatch: "Bu filtrelere uyan kayıt yok.", all: "Tümü", status: "Durum", review: "İnceleme durumu", language: "Dil", category: "Kategori",
    published: "Yayında", draft: "Yayında değil", scheduled: "Zamanlandı", expired: "Sona erdi", missing: "Eksik: {lang}", languages: "Tamamlanan diller", count: "{n} kayıt",
    publish: "Yayınla", unpublish: "Yayından kaldır", feature: "Öne çıkar", unfeature: "Öne çıkanlardan kaldır", up: "Yukarı taşı", down: "Aşağı taşı",
    deleteTitle: "Kalıcı olarak silinsin mi?", deleteText: "\"{name}\" ve çevirileri silinecek. Bu işlem geri alınamaz.", deleted: "Silindi.", updated: "Güncellendi.", orderHint: "Sırayı değiştirmek için filtreleri temizleyin.",
  },
  editor: {
    details: "Bilgiler", texts: "Metinler", links: "İlgili içerik", sources: "Kaynaklar", publication: "Yayın", preview: "Önizleme", previewHint: "Önizlemek için önce kaydedin.",
    saveDraft: "Kaydet", publish: "Şimdi yayınla", schedule: "Zamanla", update: "Kaydet ve siteyi güncelle", unpublish: "Yayından kaldır", saved: "Kaydedildi.", autosaved: "Saat {time} itibarıyla otomatik kaydedildi", unsaved: "Kaydedilmemiş değişiklikler", saving: "Kaydediliyor…",
    publishAt: "Yayın tarihi (Türkiye saati)", publishAtHint: "Hemen yayınlamak için boş bırakın. İleri bir tarih seçerseniz yazı o saatten en geç 5 dakika sonra kendiliğinden yayınlanır.", isScheduled: "{date} için zamanlandı", isLive: "{date} tarihinden beri yayında", live: "Sitede yayında", notLive: "Ziyaretçiler görmüyor",
    taken: "Bu bağlantı zaten kullanılıyor.",
    incomplete: "Yayınlamadan önce en az bir dilde ana metinleri doldurun.", complete: "Tamamlandı", notComplete: "Tamamlanmadı, bu yüzden bu dilde gösterilmez",
    review: "İnceleme durumu", featured: "Öne çıkan", choose: "Seçin", none: "Yok", chooseImage: "Görsel seç", changeImage: "Değiştir", removeImage: "Kaldır", notFound: "Bu kayıt artık yok.", tabs: "Metinlerin dili",
  },
  featuredHints: {
    faq: "Ana sayfada göster (5 ile 7 soru idealdir).", services: "Ana sayfa fotoğrafının altındaki şeritte göster.", blog: "Blog sayfasında büyük yazı olarak göster.",
    destinations: "Ana sayfada göster.", offers: "Ana sayfada göster.", reviews: "Ana sayfada göster.",
  } as Record<string, string>,
  fields: {
    category_id: "Kategori", slug: "Bağlantı (slug)", icon: "Simge", image_path: "Görsel", cover_path: "Kapak görseli", cover_credit: "Fotoğraf künyesi", cover_credit_url: "Künye bağlantısı", og_image_path: "Paylaşım görseli (Open Graph)", last_verified_on: "Bilgilerin son doğrulandığı tarih",
    distance_km: "Karayolu mesafesi (km)", duration_minutes: "Sürüş süresi (dakika)", distance_source_url: "Mesafenin kaynağı", maps_url: "Google Haritalar bağlantısı", latitude: "Enlem", longitude: "Boylam", recommended_categories: "Uygun araç kategorileri",
    discount_percent: "İndirim (%)", starts_at: "Başlangıç (Türkiye saati)", ends_at: "Bitiş (Türkiye saati)", author_name: "Müşteri adı", rating: "Puan (1 ile 5)", body: "Metin", locale: "Dil", review_date: "Tarih", source: "Kaynak", source_url: "Yorumun bağlantısı", photo_path: "Müşteri fotoğrafı",
    video_url: "Video bağlantısı", destination_id: "Gezi noktası", post_id: "Yazı", credit: "Fotoğraf künyesi", credit_url: "Künye bağlantısı", kind: "Kullanım yeri", name_tr: "Ad (Türkçe)", name_ar: "Ad (Arapça)", name_en: "Ad (İngilizce)",
    question: "Soru", answer: "Cevap", title: "Başlık", description: "Açıklama", excerpt: "Özet", faqs: "Sorular ve cevaplar", cover_alt: "Kapak görselinin açıklaması", whatsapp_message: "WhatsApp mesajı", seo_title: "SEO başlığı", seo_description: "SEO açıklaması",
    name: "Ad", summary: "Özet", start_location: "Başlangıç noktası", best_season: "En uygun mevsim", road_conditions: "Yol durumu", tips: "Öneriler", terms: "Koşullar", alt: "Görsel açıklaması", caption: "Alt yazı",
  } as Record<string, string>,
  hints: {
    slug: "Küçük harf, rakam ve tire. Boş bırakırsanız başlıktan oluşturulur.", answer: "Boş satır yeni paragraf başlatır.", og_image_path: "İsteğe bağlı. Boşsa kapak görseli kullanılır.",
    distance_km: "Doğrulanmadıysa boş bırakın.", discount_percent: "Yalnızca gerçekten yaptığınız indirimi yazın, yoksa boş bırakın.", video_url: "İsteğe bağlı: kısa bir videonun https bağlantısı (YouTube, Instagram veya video dosyası).", photo_path: "Yalnızca müşterinin izniyle.",
    whatsapp_message: "İsteğe bağlı. Bu sayfadan yazan müşteriler için hazırlanan mesaj.", cover_alt: "Göremeyen ziyaretçiler için fotoğrafta ne olduğunu yazın.", alt: "Fotoğrafta ne olduğunu yazın.", tips: "Her satıra bir öneri.", source_url: "İsteğe bağlı.", seo_title: "İsteğe bağlı. Boşsa başlık kullanılır.", seo_description: "İsteğe bağlı. Boşsa özet kullanılır.",
  } as Record<string, string>,
  options: {
    kind: { faq: "SSS", blog: "Blog", tag: "Blog etiketleri", gallery: "Galeri" },
    source: { direct: "Doğrudan bize iletti", google: "Google", whatsapp: "WhatsApp", instagram: "Instagram", other: "Diğer" },
    review_status: { researching: "Araştırılıyor", draft: "Taslak", fact_check: "Bilgi doğrulaması gerekli", company_confirmation: "Şirket onayı gerekli", reviewed: "İncelendi", ready: "Yayına hazır" },
    status: { verified: "Doğrulandı", partial: "Kısmen doğrulandı", unverified: "Doğrulanmadı" },
  } as Record<string, Record<string, string>>,
  linkLabels: { blog_post_tags: "Etiketler", blog_post_destinations: "İlgili gezi noktaları", blog_post_vehicles: "İlgili araçlar", blog_post_related: "İlgili yazılar", destination_vehicles: "İlgili araçlar", special_offer_vehicles: "Kampanyadaki araçlar" } as Record<string, string>,
  linkHint: "Seçim yapmazsanız uygun içerikler otomatik gösterilir.",
  sources: { hint: "Yalnızca herkese açık işaretlenen kaynaklar sayfanın sonunda gösterilir.", add: "Kaynak ekle", title: "Başlık", url: "Bağlantı", publisher: "Yayıncı", language: "Dil", published_on: "Yayın tarihi", verified_on: "Doğrulama tarihi", claim: "Doğrulanan bilgi", status: "Durum", notes: "İç notlar", is_public: "Sayfada göster", remove: "Kaynağı kaldır" },
  faqs: { q: "Soru", a: "Cevap", add: "Soru ekle", remove: "Soruyu kaldır" },
  rich: {
    label: "Metin düzenleyici", h2: "Başlık", h3: "Alt başlık", bold: "Kalın", italic: "İtalik", ul: "Madde listesi", ol: "Numaralı liste", quote: "Alıntı", link: "Bağlantı", image: "Görsel", table: "Tablo", undo: "Geri al", redo: "Yinele", unlink: "Bağlantıyı kaldır", apply: "Uygula",
    linkHint: "https://… veya bu sitenin bir sayfası: destination:uzungol, article:…, vehicle:renault-duster, page:contact, whatsapp:", alt: "Görsel açıklaması", credit: "Görselin altındaki künye",
    addRow: "Satır ekle", addColumn: "Sütun ekle", deleteRow: "Satırı sil", deleteColumn: "Sütunu sil", deleteTable: "Tabloyu sil",
  },
  analytics: {
    title: "İstatistikler", subtitle: "Ziyaretler ve WhatsApp tıklamaları. Bu sayılar rezervasyon değildir.", off: "İstatistikler kapalı. Açtığınızda yalnızca o andan sonraki ziyaretler sayılır.", toggle: "Ziyaret istatistiklerini topla", toggleHint: "Çerez, IP adresi, isim, telefon veya mesaj içeriği kaydedilmez. Açmadan önce gizlilik metninize kısa bir açıklama ekleyin.",
    ranges: { today: "Bugün", d7: "7 gün", d30: "30 gün", d90: "90 gün", custom: "Özel" }, from: "Başlangıç", to: "Bitiş", apply: "Göster",
    views: "Sayfa görüntüleme", visitors: "Ziyaretçi", visitorsHint: "Aynı kişi farklı günlerde yeniden sayılır, çünkü ziyaretçileri günler arasında takip etmiyoruz.", whatsapp: "WhatsApp tıklaması", whatsappHint: "Düğmeye tıklama sayısıdır; gönderilen mesaj veya rezervasyon değildir.", vehicleViews: "Araç sayfası görüntüleme",
    daily: "Günlük", table: "Tablo olarak göster", day: "Gün", vehicles: "En çok bakılan araçlar", vehicleWhatsapp: "WhatsApp'tan en çok sorulan araçlar", posts: "En çok okunan yazılar", destinations: "En çok bakılan gezi noktaları", locales: "Diller", devices: "Cihazlar", countries: "Ülkeler", referrers: "Ziyaret kaynakları", direct: "Doğrudan veya bilinmiyor", unknown: "Bilinmiyor", device: { mobile: "Telefon", tablet: "Tablet", desktop: "Bilgisayar" }, empty: "Bu tarihlerde kayıt yok.",
  },
  library: {
    title: "Hazır içerikler", subtitle: "Araştırılmış yazılar, gezi noktaları ve sorular. Buradan panele taslak olarak eklenir; siz yayınlamadan sitede görünmez.", articles: "Yazılar", destinations: "Gezi noktaları", faq: "Sorular", empty: "Bu sürümde hazır içerik yok.",
    add: "Eksik olanları taslak olarak ekle ({n})", refresh: "Yayınlanmamış taslakları da yenile (panelde yaptığınız değişiklikler silinir)", working: "Ekleniyor: {n} / {total}", done: "{n} içerik taslak olarak eklendi.", failed: "{n} içerik eklenemedi: {names}", missing: "Panelde yok", draft: "Taslak", published: "Yayında",
    publish: "Tüm taslakları yayınla ({n})", publishText: "{n} içerik sitede hemen herkese görünür olacak. Üzerinde çalıştığınız hazır taslaklar da buna dahildir.", publishing: "Yayınlanıyor: {n} / {total}", publishDone: "{n} içerik yayınlandı.", publishFailed: "{n} içerik yayınlanamadı: {names}", interrupted: "Bağlantı kesildi. Tamamlananlar kaydedildi. İnternetiniz geri gelince sayfayı yenileyip düğmeye yeniden basın, kaldığı yerden devam eder.",
  },
  media: { title: "Medya kütüphanesi", subtitle: "Site içeriği için yüklenen görseller.", upload: "Görsel yükle", choose: "Görsel seçin", empty: "Henüz görsel yüklenmedi.", deleteTitle: "Görsel silinsin mi?", deleteText: "Dosya kalıcı olarak silinecek.", inUse: "Bu görsel site içeriğinde kullanıldığı için silinmedi.", uploaded: "Görseller yüklendi.", copy: "Bağlantıyı kopyala", copied: "Kopyalandı." },
};
export default cms;
type Loosen<T> = T extends string ? string : { [K in keyof T]: Loosen<T[K]> };
export type CmsDictionary = Loosen<typeof cms>;

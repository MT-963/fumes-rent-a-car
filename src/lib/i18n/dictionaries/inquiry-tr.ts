import type { ServiceId } from "@/lib/inquiry/services";
import type { AirportType, ErrorKey, PlaceGroup, PlaceType } from "@/lib/inquiry/state";
import type { CountForms, DurationForms } from "@/lib/inquiry/dates";

/** Texts of the rental request: search, calendar, options and the WhatsApp message. */
export type InquiryDictionary = {
  search: Record<"title" | "pickup" | "dropoff" | "pickupDate" | "returnDate" | "pickupTime" | "returnTime" | "choosePlace" | "chooseDate" | "different" | "submit" | "clear" | "confirmNote" | "airportCharge", string>;
  places: Record<PlaceType, string>;
  airportsShort: Record<AirportType, string>;
  placeHints: Record<PlaceType, string>;
  placeGroups: Record<PlaceGroup, string>;
  place: Record<"hotelReturn" | "searchLabel" | "searchPlaceholder" | "useTyped" | "hotelTitle" | "hotelReturnTitle" | "otherTitle" | "otherReturnTitle" | "city" | "cityPlaceholder" | "hotel" | "hotelUndecided" | "address" | "addressPlaceholder" | "hotelCharge" | "otherNote", string>;
  calendar: Record<"title" | "previous" | "next" | "shortcuts" | "done" | "timezone" | "startMark" | "endMark" | "help", string>;
  duration: DurationForms & { label: string };
  errors: Record<ErrorKey, string>;
  summary: Record<"edit" | "done" | "empty" | "add" | "continue" | "datesExpired" | "vehicleGone" | "sameReturn", string>;
  select: Record<"select" | "selected" | "quickAsk", string>;
  panel: Record<"title" | "close" | "vehicle" | "changeVehicle" | "chooseVehicle" | "rental" | "services" | "servicesNote" | "travel" | "travelNote" | "optional" | "included" | "conditions" | "summary" | "whatsapp" | "copy" | "copied" | "copyFailed" | "preview" | "reset" | "resetConfirm" | "sendNote" | "increase" | "decrease", string>;
  services: Record<ServiceId, { title: string; text: string }>;
  child: Record<"title" | "note" | "age" | "height" | "weight" | "cm" | "kg", string>;
  travel: Record<"name" | "adults" | "kids" | "bags" | "flight" | "flightPlaceholder" | "notes" | "notesPlaceholder", string>;
  capacity: string;
  capacityBags: string;
  included: string[];
  conditions: string[];
  message: Record<"greeting" | "intro" | "vehicle" | "pickup" | "dropoff" | "trip" | "extras" | "notes" | "adults" | "kids" | "bags" | "hotel" | "hotelUndecided" | "city" | "address" | "differentAirport" | "differentPlace" | "closing" | "thanks" | "comma", string> & { child_seat: CountForms };
};

const inquiry: InquiryDictionary = {
  search: {
    title: "Araç kiralama talebi", pickup: "Alış yeri", dropoff: "İade yeri", pickupDate: "Alış tarihi", returnDate: "İade tarihi", pickupTime: "Alış saati", returnTime: "İade saati",
    choosePlace: "Yer seçin", chooseDate: "Tarih seçin", different: "Aracı farklı bir yerde teslim edeceğim", submit: "Araçları Görüntüle", clear: "Seçimleri temizle",
    confirmNote: "Araç müsaitliği ve nihai fiyat WhatsApp üzerinden teyit edilir.",
    airportCharge: "Farklı havalimanında iade ek ücrete tabidir ve teyit gerektirir. Tutarı WhatsApp'ta bildiririz.",
  },
  places: { tzx: "Trabzon Havalimanı (TZX)", rzv: "Rize-Artvin Havalimanı (RZV)", ist: "İstanbul Havalimanı (IST)", saw: "Sabiha Gökçen Havalimanı (SAW)", hotel: "Otele teslimat", other: "Başka bir yer" },
  airportsShort: { tzx: "Trabzon (TZX)", rzv: "Rize-Artvin (RZV)", ist: "İstanbul (IST)", saw: "Sabiha Gökçen (SAW)" },
  placeHints: { tzx: "Trabzon", rzv: "Rize, Pazar", ist: "Arnavutköy, İstanbul", saw: "Pendik, İstanbul", hotel: "Otelinizin adını yazın veya sonra bildirin", other: "Hizmet bölgemizdeki bir adres" },
  placeGroups: { airports: "Havalimanları", hotels: "Oteller", others: "Diğer yerler" },
  place: {
    hotelReturn: "Otelde iade", searchLabel: "Yer ara", searchPlaceholder: "Havalimanı, otel veya ilçe", useTyped: "Bu yeri kullan: {q}",
    hotelTitle: "Aracı alacağınız otel", hotelReturnTitle: "Aracı iade edeceğiniz otel", otherTitle: "Aracı alacağınız yer", otherReturnTitle: "Aracı iade edeceğiniz yer",
    city: "Şehir veya ilçe", cityPlaceholder: "Örneğin: Trabzon, Ortahisar", hotel: "Otel adı", hotelUndecided: "Otelim henüz belli değil",
    address: "Adres veya Google Haritalar bağlantısı", addressPlaceholder: "Cadde, bina veya bağlantı",
    hotelCharge: "Ücret otelin uzaklığına göre belirlenir ve WhatsApp'ta bildirilir.", otherNote: "Bu adres teyit gerektirir.",
  },
  calendar: {
    title: "Kiralama tarihleri", previous: "Önceki ay", next: "Sonraki ay", shortcuts: "Hızlı seçim", done: "Tamam", timezone: "Saatler Türkiye saatidir.",
    startMark: "alış", endMark: "iade", help: "Günler arasında ok tuşlarıyla, aylar arasında Page Up ve Page Down ile gezinin.",
  },
  duration: { label: "Kiralama süresi", days: { other: "{n} gün" }, hours: { other: "{n} saat" }, minutes: { other: "{n} dakika" }, join: " " },
  errors: {
    place: "Lütfen bir yer seçin.", city: "Lütfen şehri veya ilçeyi yazın.", hotel: "Otel adını yazın veya henüz belli olmadığını işaretleyin.",
    pickupDate: "Alış tarihini seçin.", pickupTime: "Alış saatini seçin.", returnDate: "İade tarihini seçin.", returnTime: "İade saatini seçin.",
    past: "Bu zaman geçti. Lütfen daha ileri bir zaman seçin.", order: "İade, alıştan sonra olmalıdır.",
  },
  summary: {
    edit: "Düzenle", done: "Kaydet", empty: "Yer ve tarihlerinizi ekleyin, mesajınıza biz yazalım.", add: "Tarih ekle", continue: "Devam et: {vehicle}",
    datesExpired: "Önceki tarihleriniz geçti. Lütfen yeni tarih seçin.", vehicleGone: "Seçtiğiniz araç artık listede değil. Diğer bilgileriniz duruyor, lütfen başka bir araç seçin.", sameReturn: "Aynı yerde iade",
  },
  select: { select: "Bu Aracı Seç", selected: "Seçildi, devam et", quickAsk: "WhatsApp'tan hızlıca sorun" },
  panel: {
    title: "Talebinizi hazırlayın", close: "Kapat", vehicle: "Seçilen araç", changeVehicle: "Aracı değiştir", chooseVehicle: "Bir araç seçin", rental: "Kiralama bilgileri",
    services: "İsteğe bağlı hizmetler", servicesNote: "Bunlar birer taleptir. Uygunluğu ve varsa ücretini WhatsApp'ta teyit ederiz.", travel: "Yolculuk bilgileri", travelNote: "Tamamı isteğe bağlıdır.", optional: "isteğe bağlı",
    included: "Kiralamaya dahil", conditions: "Bilmeniz gerekenler", summary: "Talep özeti", whatsapp: "WhatsApp'tan Fiyat ve Müsaitlik Sor", copy: "Mesajı kopyala", copied: "Mesaj kopyalandı", copyFailed: "Kopyalanamadı. Metni önizlemeden seçip kopyalayın.",
    preview: "Mesajı önizle", reset: "Talebi sıfırla", resetConfirm: "Emin misiniz? Sıfırlamak için tekrar basın", sendNote: "WhatsApp açılır, mesajı siz gönderirsiniz. Bu bir rezervasyon onayı değildir.",
    increase: "Artır: {item}", decrease: "Azalt: {item}",
  },
  services: {
    additional_driver: { title: "Ek sürücü", text: "Aracı ikinci bir kişi de kullanacaksa. Ek ücrete tabidir." },
    child_seat: { title: "Çocuk koltuğu", text: "Yaş, boy ve kiloyu yazarsanız doğru koltuğu hazırlarız. Ek ücrete tabidir." },
    hotel_delivery: { title: "Otele araç teslimi", text: "Aracı konakladığınız otele getiririz. Ücret uzaklığa göre belirlenir." },
    hotel_collection: { title: "Aracın otelden alınması", text: "Kiralama bitince aracı otelinizden alırız. Ücret uzaklığa göre belirlenir." },
    different_return: { title: "Farklı yerde iade", text: "Aracı aldığınız yerden başka bir yerde bırakın. Ek ücrete ve teyide tabidir." },
    airport_meeting: { title: "Havalimanında karşılama", text: "Terminalde karşılanma talebi. Uygunluğa göre teyit ederiz." },
  },
  child: { title: "{n}. çocuk", note: "Doğru koltuk için, isteğe bağlı", age: "Yaş", height: "Boy", weight: "Kilo", cm: "cm", kg: "kg" },
  travel: {
    name: "Adınız", adults: "Yetişkin", kids: "Çocuk", bags: "Valiz", flight: "Uçuş numarası", flightPlaceholder: "TK1234",
    notes: "Notlarınız", notesPlaceholder: "Eklemek istediğiniz bir not veya özel bir talebiniz var mı?",
  },
  capacity: "{vehicle} {seats} kişiliktir, siz {people} kişisiniz. Başka bir araç seçebilir veya bize WhatsApp'tan danışabilirsiniz.",
  capacityBags: "{vehicle} aracının bagajı {large} büyük ve {small} küçük valiz alır. Daha fazla valiz için başka bir araç seçebilir veya bize danışabilirsiniz.",
  included: ["Tüm araçlarımız otomatik vitestir", "Karadeniz Bölgesi'nde sınırsız kilometre", "Kış aylarında kış lastiği"],
  conditions: ["Araçlar toprak ve stabilize yollarda kullanılamaz", "Kar zinciri verilmez", "Farklı havalimanında iade, uygunluğa göre ek ücretle yapılır"],
  message: {
    greeting: "Merhaba FUMES Rent a Car,", intro: "Aşağıdaki araç için müsaitlik ve fiyat bilgisi almak istiyorum.", vehicle: "Araç", pickup: "Teslim Alma", dropoff: "İade",
    trip: "Yolculuk Bilgileri", extras: "Ek Talepler", notes: "Notlar", adults: "Yetişkin sayısı", kids: "Çocuk sayısı", bags: "Valiz sayısı",
    hotel: "Otel", hotelUndecided: "Otel (henüz belli değil)", city: "Şehir / ilçe", address: "Adres", differentAirport: "Farklı havalimanında iade", differentPlace: "Farklı yerde iade",
    child_seat: { other: "{n} çocuk koltuğu" },
    closing: "Tüm ek hizmetler ve ücretler dahil toplam fiyatı ve aracın müsaitlik durumunu paylaşabilir misiniz?", thanks: "Teşekkürler.", comma: ", ",
  },
};
export default inquiry;

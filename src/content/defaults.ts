import type { Locale } from "@/lib/i18n/config";
import type { PageContentMap, SiteSettings } from "./types";

/**
 * Initial editable content. This file is the single source for the seed
 * migration (scripts/generate-seed.mjs) and is used as a fallback if a row is
 * ever missing from the database. Everything here can be edited from /admin.
 *
 * Note: no company history, years of experience, awards, addresses or legal
 * identifiers are stated — those must be provided by the business.
 */
export const defaultPages: Record<Locale, PageContentMap> = {
  tr: {
    home: {
      hero: {
        eyebrow: "Premium Araç Kiralama",
        title: "Yolculuğunuzun Keyfini Çıkarın.",
        description:
          "Konfor, güven ve özgürlüğü bir araya getiren araç kiralama deneyimi. Size en uygun aracı keşfedin.",
        primaryCta: "Araçlarımızı Keşfedin",
        secondaryCta: "WhatsApp ile İletişime Geçin",
      },
      why: {
        eyebrow: "Neden FUMES?",
        title: "Her yolculukta güven ve konfor",
        description:
          "Araç kiralamayı sade, şeffaf ve keyifli hale getirmek için her detayı özenle düşünüyoruz.",
        items: [
          { title: "Güvenilir Hizmet", description: "Açık iletişim ve net bilgilendirme ile her adımda yanınızdayız." },
          { title: "Konforlu Araçlar", description: "Bakımlı ve temiz araçlarla rahat bir sürüş deneyimi sunuyoruz." },
          { title: "Kolay İletişim", description: "Tek bir WhatsApp mesajıyla bize hızlıca ulaşabilirsiniz." },
          { title: "Profesyonel Destek", description: "Sorularınızı yanıtlıyor, size en uygun aracı birlikte belirliyoruz." },
          { title: "Müşteri Memnuniyeti", description: "Önceliğimiz, yolculuğunuzun sorunsuz ve keyifli geçmesidir." },
        ],
      },
      fleet: {
        eyebrow: "Filomuz",
        title: "Öne çıkan araçlarımız",
        description: "İhtiyacınıza uygun aracı seçin, detayları WhatsApp üzerinden birlikte netleştirelim.",
      },
      how: {
        eyebrow: "Nasıl Çalışır?",
        title: "Üç adımda yola çıkın",
        steps: [
          { title: "Aracınızı Seçin", description: "Filomuzu inceleyin ve size uygun aracı belirleyin." },
          { title: "WhatsApp ile Yazın", description: "Seçtiğiniz araçla ilgili mesajınız otomatik olarak hazırlanır." },
          { title: "Konuşalım ve Yola Çıkın", description: "Kiralama detaylarını birlikte netleştirelim, yolculuğun keyfini çıkarın." },
        ],
      },
      about: {
        eyebrow: "Hakkımızda",
        title: "FUMES RENT A CAR",
        body:
          "FUMES RENT A CAR, konforlu ve güvenilir araç kiralama hizmeti sunmayı amaçlar. Size en uygun aracı bulmanız için kişisel ve hızlı iletişimi ön planda tutuyoruz.",
      },
      cta: {
        title: "Yolculuğunuz FUMES ile Başlıyor.",
        description: "Araçlarımız ve kiralama koşulları hakkında bilgi almak için bize hemen yazın.",
        button: "WhatsApp ile İletişime Geçin",
      },
    },
    about: {
      title: "Hakkımızda",
      intro:
        "FUMES RENT A CAR olarak amacımız, araç kiralamayı herkes için kolay, şeffaf ve keyifli bir deneyime dönüştürmek.",
      body:
        "Her müşterimizin ihtiyacının farklı olduğunu biliyoruz. Bu nedenle rezervasyon formları yerine doğrudan iletişimi tercih ediyoruz: WhatsApp üzerinden bize yazın, size en uygun aracı ve kiralama koşullarını birlikte belirleyelim.\n\nAraçlarımızın güncel bilgilerini web sitemiz üzerinden inceleyebilir, merak ettiğiniz her konuyu ekibimize sorabilirsiniz.",
      values: [
        { title: "Şeffaflık", description: "Kiralama koşullarını açık ve anlaşılır şekilde paylaşırız." },
        { title: "Konfor", description: "Yolculuğunuzun rahat geçmesi için özenle hazırlanmış araçlar." },
        { title: "Yakın İletişim", description: "Sorularınıza hızlı ve kişisel yanıtlar." },
      ],
    },
    contact: {
      title: "İletişim",
      description:
        "Araçlarımız ve kiralama koşulları hakkında bilgi almak için WhatsApp üzerinden bize ulaşabilirsiniz.",
    },
    footer: {
      description: "Konfor, güven ve özgürlüğü bir araya getiren premium araç kiralama deneyimi.",
    },
    privacy: {
      title: "Gizlilik Politikası",
      needsReview: true,
      body:
        "Bu metin bir taslaktır ve yayınlanmadan önce şirket bilgileri ile hukuki danışmanınız tarafından doğrulanmalıdır.\n\nToplanan Bilgiler\nBu web sitesi bir rezervasyon veya ödeme sistemi içermez. WhatsApp üzerinden bizimle iletişime geçtiğinizde paylaştığınız bilgiler yalnızca talebinizi yanıtlamak amacıyla kullanılır.\n\nÇerezler\nWeb sitesi, temel işlevler için zorunlu çerezler kullanabilir.\n\nÜçüncü Taraf Hizmetler\nWhatsApp bağlantıları, WhatsApp'ın kendi gizlilik politikasına tabidir.\n\nİletişim\nGizlilikle ilgili sorularınız için iletişim sayfamızdaki kanalları kullanabilirsiniz.",
    },
    terms: {
      title: "Şartlar ve Koşullar",
      needsReview: true,
      body:
        "Bu metin bir taslaktır ve yayınlanmadan önce şirket bilgileri ile hukuki danışmanınız tarafından doğrulanmalıdır.\n\nGenel\nBu web sitesindeki araç bilgileri bilgilendirme amaçlıdır. Kiralama koşulları, fiyatlar ve araç uygunluğu WhatsApp üzerinden yapılan görüşme ile netleşir.\n\nRezervasyon\nWeb sitesi üzerinden online rezervasyon veya ödeme yapılmaz.\n\nDeğişiklikler\nFUMES RENT A CAR, web sitesindeki bilgileri önceden haber vermeksizin güncelleme hakkını saklı tutar.",
    },
  },
  ar: {
    home: {
      hero: {
        eyebrow: "تأجير سيارات فاخرة",
        title: "استمتع برحلتك.",
        description: "تجربة تأجير سيارات تجمع بين الراحة والثقة والحرية. اكتشف السيارة الأنسب لك.",
        primaryCta: "اكتشف سياراتنا",
        secondaryCta: "تواصل معنا عبر واتساب",
      },
      why: {
        eyebrow: "لماذا FUMES؟",
        title: "الثقة والراحة في كل رحلة",
        description: "نهتم بكل التفاصيل لنجعل تأجير السيارات تجربة بسيطة وشفافة وممتعة.",
        items: [
          { title: "خدمة موثوقة", description: "نرافقك في كل خطوة بتواصل واضح ومعلومات دقيقة." },
          { title: "سيارات مريحة", description: "سيارات نظيفة ومُعتنى بها لتجربة قيادة مريحة." },
          { title: "تواصل سهل", description: "رسالة واحدة عبر واتساب تكفي للوصول إلينا بسرعة." },
          { title: "دعم احترافي", description: "نجيب عن أسئلتك ونساعدك في اختيار السيارة المناسبة." },
          { title: "رضا العملاء", description: "أولويتنا أن تكون رحلتك سلسة وممتعة." },
        ],
      },
      fleet: {
        eyebrow: "أسطولنا",
        title: "سياراتنا المميزة",
        description: "اختر السيارة التي تناسب احتياجاتك، ولنتفق على التفاصيل معًا عبر واتساب.",
      },
      how: {
        eyebrow: "كيف يعمل؟",
        title: "انطلق في ثلاث خطوات",
        steps: [
          { title: "اختر سيارتك", description: "تصفح أسطولنا واختر السيارة المناسبة لك." },
          { title: "راسلنا عبر واتساب", description: "تُجهَّز رسالتك تلقائيًا باسم السيارة التي اخترتها." },
          { title: "ناقش التفاصيل واستمتع برحلتك", description: "نتفق معًا على تفاصيل الإيجار، ثم انطلق في رحلتك." },
        ],
      },
      about: {
        eyebrow: "من نحن",
        title: "FUMES RENT A CAR",
        body:
          "تهدف FUMES RENT A CAR إلى تقديم خدمة تأجير سيارات مريحة وموثوقة. نحرص على التواصل الشخصي والسريع لمساعدتك في العثور على السيارة الأنسب لك.",
      },
      cta: {
        title: "رحلتك تبدأ مع FUMES.",
        description: "راسلنا الآن للحصول على معلومات حول سياراتنا وشروط الإيجار.",
        button: "تواصل معنا عبر واتساب",
      },
    },
    about: {
      title: "من نحن",
      intro: "في FUMES RENT A CAR، هدفنا أن نجعل تأجير السيارات تجربة سهلة وشفافة وممتعة للجميع.",
      body:
        "نعلم أن احتياجات كل عميل مختلفة، لذلك نفضّل التواصل المباشر بدلًا من نماذج الحجز: راسلنا عبر واتساب، ولنحدد معًا السيارة وشروط الإيجار الأنسب لك.\n\nيمكنك الاطلاع على أحدث معلومات سياراتنا عبر موقعنا، وطرح أي سؤال على فريقنا.",
      values: [
        { title: "الشفافية", description: "نشارك شروط الإيجار بوضوح ودون تعقيد." },
        { title: "الراحة", description: "سيارات مُجهّزة بعناية لرحلة مريحة." },
        { title: "تواصل قريب", description: "إجابات سريعة وشخصية عن أسئلتك." },
      ],
    },
    contact: {
      title: "اتصل بنا",
      description: "للحصول على معلومات حول سياراتنا وشروط الإيجار، تواصل معنا عبر واتساب.",
    },
    footer: {
      description: "تجربة تأجير سيارات فاخرة تجمع بين الراحة والثقة والحرية.",
    },
    privacy: {
      title: "سياسة الخصوصية",
      needsReview: true,
      body:
        "هذا النص مسودة ويجب التحقق منه بمعلومات الشركة ومن قِبل مستشارك القانوني قبل النشر.\n\nالمعلومات التي نجمعها\nلا يتضمن هذا الموقع نظام حجز أو دفع. تُستخدم المعلومات التي تشاركها عند التواصل معنا عبر واتساب فقط للرد على طلبك.\n\nملفات تعريف الارتباط\nقد يستخدم الموقع ملفات تعريف ارتباط ضرورية لوظائفه الأساسية.\n\nخدمات الطرف الثالث\nتخضع روابط واتساب لسياسة الخصوصية الخاصة بواتساب.\n\nالتواصل\nلأي أسئلة تتعلق بالخصوصية، يمكنك استخدام قنوات التواصل في صفحة الاتصال.",
    },
    terms: {
      title: "الشروط والأحكام",
      needsReview: true,
      body:
        "هذا النص مسودة ويجب التحقق منه بمعلومات الشركة ومن قِبل مستشارك القانوني قبل النشر.\n\nعام\nمعلومات السيارات في هذا الموقع لأغراض إعلامية. تتحدد شروط الإيجار والأسعار وتوفر السيارات من خلال التواصل عبر واتساب.\n\nالحجز\nلا يتم الحجز أو الدفع عبر الإنترنت من خلال هذا الموقع.\n\nالتعديلات\nتحتفظ FUMES RENT A CAR بحق تحديث المعلومات على الموقع دون إشعار مسبق.",
    },
  },
  en: {
    home: {
      hero: {
        eyebrow: "Premium Car Rental",
        title: "Enjoy Every Mile of Your Journey.",
        description:
          "A car rental experience that brings together comfort, trust and freedom. Discover the vehicle that suits you best.",
        primaryCta: "Explore Our Fleet",
        secondaryCta: "Contact Us on WhatsApp",
      },
      why: {
        eyebrow: "Why FUMES?",
        title: "Trust and comfort on every journey",
        description: "We take care of every detail to make car rental simple, transparent and enjoyable.",
        items: [
          { title: "Reliable Service", description: "Clear communication and accurate information at every step." },
          { title: "Comfortable Vehicles", description: "Clean, well-maintained cars for a relaxed drive." },
          { title: "Easy Contact", description: "A single WhatsApp message is all it takes to reach us." },
          { title: "Professional Support", description: "We answer your questions and help you choose the right car." },
          { title: "Customer Satisfaction", description: "Our priority is a smooth and enjoyable journey for you." },
        ],
      },
      fleet: {
        eyebrow: "Our Fleet",
        title: "Featured vehicles",
        description: "Choose the car that fits your plans and we will finalise the details together on WhatsApp.",
      },
      how: {
        eyebrow: "How It Works",
        title: "On the road in three steps",
        steps: [
          { title: "Choose Your Vehicle", description: "Browse our fleet and pick the car that suits you." },
          { title: "Contact Us on WhatsApp", description: "Your message is prepared automatically with the vehicle you chose." },
          { title: "Discuss and Enjoy the Ride", description: "We agree on the rental details together, then you enjoy your journey." },
        ],
      },
      about: {
        eyebrow: "About Us",
        title: "FUMES RENT A CAR",
        body:
          "FUMES RENT A CAR aims to provide a comfortable and reliable car rental service. We put personal, fast communication first to help you find the right vehicle.",
      },
      cta: {
        title: "Your Journey Starts With FUMES.",
        description: "Message us now for information about our vehicles and rental conditions.",
        button: "Contact Us on WhatsApp",
      },
    },
    about: {
      title: "About Us",
      intro: "At FUMES RENT A CAR, our goal is to make car rental an easy, transparent and enjoyable experience for everyone.",
      body:
        "We know every customer's needs are different. That is why we prefer direct conversation over booking forms: message us on WhatsApp and we will find the right vehicle and rental conditions for you together.\n\nYou can browse up-to-date information about our vehicles on this website and ask our team anything you would like to know.",
      values: [
        { title: "Transparency", description: "Rental conditions shared clearly and simply." },
        { title: "Comfort", description: "Carefully prepared vehicles for a relaxed journey." },
        { title: "Personal Contact", description: "Fast, personal answers to your questions." },
      ],
    },
    contact: {
      title: "Contact Us",
      description: "For information about our vehicles and rental conditions, reach us on WhatsApp.",
    },
    footer: {
      description: "A premium car rental experience that brings together comfort, trust and freedom.",
    },
    privacy: {
      title: "Privacy Policy",
      needsReview: true,
      body:
        "This text is a draft and must be verified with company details and by your legal advisor before publication.\n\nInformation We Collect\nThis website has no booking or payment system. Information you share when contacting us on WhatsApp is used only to respond to your request.\n\nCookies\nThe website may use strictly necessary cookies for core functionality.\n\nThird-Party Services\nWhatsApp links are subject to WhatsApp's own privacy policy.\n\nContact\nFor privacy questions, please use the channels on our contact page.",
    },
    terms: {
      title: "Terms and Conditions",
      needsReview: true,
      body:
        "This text is a draft and must be verified with company details and by your legal advisor before publication.\n\nGeneral\nVehicle information on this website is for informational purposes. Rental conditions, prices and availability are confirmed through conversation on WhatsApp.\n\nBookings\nNo online booking or payment is made through this website.\n\nChanges\nFUMES RENT A CAR reserves the right to update information on this website without prior notice.",
    },
  },
};

export const defaultSettings: SiteSettings = {
  general: {
    companyName: "FUMES RENT A CAR",
    defaultLocale: "tr",
    logoPath: null,
    heroImagePath: null,
  },
  contact: {
    whatsappNumber: "905616119228",
    phone: "+90 561 611 92 28",
    email: "",
    address: "",
    workingHours: { tr: "", ar: "", en: "" },
    mapUrl: "",
  },
  social: { instagram: "", facebook: "", x: "", tiktok: "", youtube: "", linkedin: "" },
  seo: {
    siteUrl: "",
    title: {
      tr: "FUMES RENT A CAR | Premium Araç Kiralama",
      ar: "FUMES RENT A CAR | تأجير سيارات فاخرة",
      en: "FUMES RENT A CAR | Premium Car Rental",
    },
    description: {
      tr: "Konfor, güven ve özgürlüğü bir araya getiren araç kiralama deneyimi. Filomuzu keşfedin ve WhatsApp ile hemen iletişime geçin.",
      ar: "تجربة تأجير سيارات تجمع بين الراحة والثقة والحرية. اكتشف أسطولنا وتواصل معنا عبر واتساب.",
      en: "A car rental experience combining comfort, trust and freedom. Explore our fleet and contact us instantly on WhatsApp.",
    },
    ogImagePath: null,
  },
};

/** The four initial vehicles. Only identity fields — no invented specs. */
export const initialVehicles = [
  { brand: "Renault", model: "Duster", slug: "renault-duster", order: 1 },
  { brand: "Dacia", model: "Sandero", slug: "dacia-sandero", order: 2 },
  { brand: "Hyundai", model: "Bayon", slug: "hyundai-bayon", order: 3 },
  { brand: "Citroën", model: "C5 Aircross", slug: "citroen-c5-aircross", order: 4 },
] as const;

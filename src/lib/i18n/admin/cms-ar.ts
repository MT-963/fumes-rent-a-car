import type { CmsDictionary } from "./cms-tr";

const cms: CmsDictionary = {
  groups: { fleet: "الأسطول", content: "المحتوى", marketing: "التسويق", settings: "الإعدادات" },
  nav: { analytics: "الإحصائيات", pages: "الرئيسية والصفحات", media: "مكتبة الوسائط", library: "المحتوى الجاهز", company: "الشركة", contact: "التواصل وواتساب", social: "وسائل التواصل", seo: "SEO واللغات" },
  collections: {
    faq: { title: "الأسئلة الشائعة", subtitle: "الأسئلة والأجوبة التي تظهر في صفحة الأسئلة وفي الرئيسية.", add: "سؤال جديد" },
    services: { title: "الخدمات", subtitle: "انشر الخدمات المؤكدة فقط. المميزة منها تظهر أيضًا تحت صورة الصفحة الرئيسية.", add: "خدمة جديدة" },
    blog: { title: "المدونة", subtitle: "مقالات بثلاث لغات، مع مسودات وجدولة ومصادر.", add: "مقال جديد" },
    destinations: { title: "الوجهات", subtitle: "أماكن تستحق الزيارة في الشمال التركي.", add: "وجهة جديدة" },
    offers: { title: "العروض", subtitle: "العروض المعروضة في الموقع. يختفي العرض تلقائيًا بعد تاريخ انتهائه.", add: "عرض جديد" },
    reviews: { title: "آراء العملاء", subtitle: "آراء عملاء حقيقية فقط. يبقى القسم مخفيًا ما دام لا يوجد رأي منشور.", add: "رأي جديد" },
    gallery: { title: "معرض الصور", subtitle: "صور وروابط فيديو. ما له تصنيف يظهر في صفحة المعرض.", add: "صورة جديدة" },
    "content-categories": { title: "تصنيفات المحتوى", subtitle: "تصنيفات الأسئلة والمدونة والمعرض، ووسوم المدونة.", add: "تصنيف جديد" },
  },
  list: {
    publishReady: "انشر الجاهز للنشر ({n})", publishReadyText: "سيُنشر في الموقع {n} عنصر حالة مراجعته \"جاهز للنشر\".", publishedCount: "تم نشر {n} عنصر.",
    search: "بحث…", empty: "لا يوجد شيء بعد.", noMatch: "لا نتائج لهذه الفلاتر.", all: "الكل", status: "الحالة", review: "حالة المراجعة", language: "اللغة", category: "التصنيف",
    published: "منشور", draft: "غير منشور", scheduled: "مجدول", expired: "منتهٍ", missing: "ينقص: {lang}", languages: "اللغات المكتملة", count: "{n} عنصر",
    publish: "نشر", unpublish: "إلغاء النشر", feature: "تمييز", unfeature: "إزالة من المميز", up: "نقل للأعلى", down: "نقل للأسفل",
    deleteTitle: "حذف نهائي؟", deleteText: "سيُحذف \"{name}\" مع ترجماته. لا يمكن التراجع عن ذلك.", deleted: "تم الحذف.", updated: "تم التحديث.", orderHint: "أزل الفلاتر لتغيير الترتيب.",
  },
  editor: {
    details: "المعلومات", texts: "النصوص", links: "محتوى مرتبط", sources: "المصادر", publication: "النشر", preview: "معاينة", previewHint: "احفظ أولًا للمعاينة.",
    saveDraft: "حفظ", publish: "نشر الآن", schedule: "جدولة", update: "حفظ وتحديث الموقع", unpublish: "إلغاء النشر", saved: "تم الحفظ.", autosaved: "حُفظ تلقائيًا الساعة {time}", unsaved: "تغييرات غير محفوظة", saving: "جارٍ الحفظ…",
    publishAt: "تاريخ النشر (بتوقيت تركيا)", publishAtHint: "اتركه فارغًا للنشر فورًا. إذا اخترت موعدًا لاحقًا يظهر المقال تلقائيًا خلال 5 دقائق من ذلك الوقت.", isScheduled: "مجدول في {date}", isLive: "منشور في الموقع منذ {date}", live: "منشور في الموقع", notLive: "لا يراه الزوار",
    taken: "هذا الرابط مستخدم من قبل.",
    incomplete: "أكمل النصوص الأساسية بلغة واحدة على الأقل قبل النشر.", complete: "مكتمل", notComplete: "غير مكتمل، لذلك لا يظهر بهذه اللغة",
    review: "حالة المراجعة", featured: "مميز", choose: "اختر", none: "لا شيء", chooseImage: "اختر صورة", changeImage: "تغيير", removeImage: "إزالة", notFound: "هذا العنصر لم يعد موجودًا.", tabs: "لغة النصوص",
  },
  featuredHints: {
    faq: "إظهار في الرئيسية (من 5 إلى 7 أسئلة هو الأنسب).", services: "إظهار في الشريط تحت صورة الرئيسية.", blog: "إظهار كمقال كبير في صفحة المدونة.",
    destinations: "إظهار في الرئيسية.", offers: "إظهار في الرئيسية.", reviews: "إظهار في الرئيسية.",
  },
  fields: {
    category_id: "التصنيف", slug: "الرابط (slug)", icon: "الأيقونة", image_path: "الصورة", cover_path: "صورة الغلاف", cover_credit: "صاحب الصورة", cover_credit_url: "رابط صاحب الصورة", og_image_path: "صورة المشاركة (Open Graph)", last_verified_on: "آخر تحقق من المعلومات",
    distance_km: "المسافة بالطريق (كم)", duration_minutes: "مدة القيادة (دقيقة)", distance_source_url: "مصدر المسافة", maps_url: "رابط خرائط Google", latitude: "خط العرض", longitude: "خط الطول", recommended_categories: "فئات السيارات المناسبة",
    discount_percent: "الخصم (%)", starts_at: "البداية (بتوقيت تركيا)", ends_at: "النهاية (بتوقيت تركيا)", author_name: "اسم العميل", rating: "التقييم (من 1 إلى 5)", body: "النص", locale: "اللغة", review_date: "التاريخ", source: "المصدر", source_url: "رابط الرأي", photo_path: "صورة العميل",
    video_url: "رابط الفيديو", destination_id: "الوجهة", post_id: "المقال", credit: "صاحب الصورة", credit_url: "رابط صاحب الصورة", kind: "مكان الاستخدام", name_tr: "الاسم (بالتركية)", name_ar: "الاسم (بالعربية)", name_en: "الاسم (بالإنجليزية)",
    question: "السؤال", answer: "الجواب", title: "العنوان", description: "الوصف", excerpt: "الملخص", faqs: "أسئلة وأجوبة", cover_alt: "وصف صورة الغلاف", whatsapp_message: "رسالة واتساب", seo_title: "عنوان SEO", seo_description: "وصف SEO",
    name: "الاسم", summary: "الملخص", start_location: "نقطة الانطلاق", best_season: "أفضل موسم", road_conditions: "حالة الطريق", tips: "نصائح", terms: "الشروط", alt: "وصف الصورة", caption: "تعليق الصورة",
  },
  hints: {
    slug: "حروف لاتينية صغيرة وأرقام وشرطات. اتركه فارغًا ليُنشأ من العنوان.", answer: "السطر الفارغ يبدأ فقرة جديدة.", og_image_path: "اختياري. تُستخدم صورة الغلاف إن كان فارغًا.",
    distance_km: "اتركه فارغًا ما لم يتم التحقق منه.", discount_percent: "فقط خصم تقدمه فعلًا، وإلا اتركه فارغًا.", video_url: "اختياري: رابط https لفيديو قصير (يوتيوب أو إنستغرام أو ملف فيديو).", photo_path: "فقط بإذن العميل.",
    whatsapp_message: "اختياري. الرسالة الجاهزة لمن يكتب من هذه الصفحة.", cover_alt: "صف ما يظهر في الصورة لمن لا يستطيع رؤيتها.", alt: "صف ما يظهر في الصورة.", tips: "نصيحة واحدة في كل سطر.", source_url: "اختياري.", seo_title: "اختياري. يُستخدم العنوان إن كان فارغًا.", seo_description: "اختياري. يُستخدم الملخص إن كان فارغًا.",
  },
  options: {
    kind: { faq: "الأسئلة الشائعة", blog: "المدونة", tag: "وسوم المدونة", gallery: "المعرض" },
    source: { direct: "أخبرنا مباشرة", google: "Google", whatsapp: "واتساب", instagram: "إنستغرام", other: "أخرى" },
    review_status: { researching: "قيد البحث", draft: "مسودة", fact_check: "يحتاج تدقيق معلومات", company_confirmation: "يحتاج تأكيد الشركة", reviewed: "تمت المراجعة", ready: "جاهز للنشر" },
    status: { verified: "مؤكد", partial: "مؤكد جزئيًا", unverified: "غير مؤكد" },
  },
  linkLabels: { blog_post_tags: "الوسوم", blog_post_destinations: "وجهات مرتبطة", blog_post_vehicles: "سيارات مرتبطة", blog_post_related: "مقالات مرتبطة", destination_vehicles: "سيارات مرتبطة", special_offer_vehicles: "سيارات هذا العرض" },
  linkHint: "إذا لم تختر شيئًا تُعرض عناصر مناسبة تلقائيًا.",
  sources: { hint: "تظهر في نهاية الصفحة المصادر المحددة كعامة فقط.", add: "إضافة مصدر", title: "العنوان", url: "الرابط", publisher: "الناشر", language: "اللغة", published_on: "تاريخ النشر", verified_on: "تاريخ التحقق", claim: "المعلومة", status: "الحالة", notes: "ملاحظات داخلية", is_public: "إظهار في الصفحة", remove: "إزالة المصدر" },
  faqs: { q: "السؤال", a: "الجواب", add: "إضافة سؤال", remove: "إزالة السؤال" },
  rich: {
    label: "محرر النص", h2: "عنوان", h3: "عنوان فرعي", bold: "عريض", italic: "مائل", ul: "قائمة نقطية", ol: "قائمة مرقمة", quote: "اقتباس", link: "رابط", image: "صورة", table: "جدول", undo: "تراجع", redo: "إعادة", unlink: "إزالة الرابط", apply: "تطبيق",
    linkHint: "https://… أو صفحة من الموقع: destination:uzungol أو article:… أو vehicle:renault-duster أو page:contact أو whatsapp:", alt: "وصف الصورة", credit: "صاحب الصورة (يظهر تحتها)",
    addRow: "إضافة صف", addColumn: "إضافة عمود", deleteRow: "حذف الصف", deleteColumn: "حذف العمود", deleteTable: "حذف الجدول",
  },
  analytics: {
    title: "الإحصائيات", subtitle: "الزيارات والنقرات على واتساب. هذه الأرقام ليست حجوزات.", off: "الإحصائيات متوقفة. عند تشغيلها تُحسب الزيارات من تلك اللحظة فقط.", toggle: "جمع إحصائيات الزيارات", toggleHint: "لا نحفظ ملفات تعريف ارتباط ولا عناوين IP ولا أسماء ولا أرقام هواتف ولا نصوص الرسائل. قبل التشغيل أضف توضيحًا قصيرًا إلى نص الخصوصية.",
    ranges: { today: "اليوم", d7: "7 أيام", d30: "30 يومًا", d90: "90 يومًا", custom: "مخصص" }, from: "من", to: "إلى", apply: "عرض",
    views: "مشاهدات الصفحات", visitors: "الزوار", visitorsHint: "الشخص نفسه يُحسب من جديد في يوم آخر، لأننا لا نتتبع الزوار بين الأيام.", whatsapp: "نقرات واتساب", whatsappHint: "عدد النقرات على الزر، وليس رسائل مرسلة ولا حجوزات.", vehicleViews: "مشاهدات صفحات السيارات",
    daily: "يوميًا", table: "عرض كجدول", day: "اليوم", vehicles: "السيارات الأكثر مشاهدة", vehicleWhatsapp: "السيارات الأكثر سؤالًا عبر واتساب", posts: "المقالات الأكثر قراءة", destinations: "الوجهات الأكثر مشاهدة", locales: "اللغات", devices: "الأجهزة", countries: "الدول", referrers: "مصادر الزيارات", direct: "مباشر أو غير معروف", unknown: "غير معروف", device: { mobile: "هاتف", tablet: "جهاز لوحي", desktop: "كمبيوتر" }, empty: "لا توجد بيانات في هذه الفترة.",
  },
  library: {
    title: "المحتوى الجاهز", subtitle: "مقالات ووجهات وأسئلة تم البحث فيها وكتابتها. تُضاف من هنا إلى اللوحة كمسودات، ولا تظهر في الموقع قبل أن تنشرها.", articles: "المقالات", destinations: "الوجهات", faq: "الأسئلة", empty: "لا يوجد محتوى جاهز في هذه النسخة.",
    add: "أضف الناقص كمسودات ({n})", refresh: "حدّث أيضًا المسودات غير المنشورة (تُحذف التعديلات التي أجريتها عليها)", working: "جارٍ الإضافة: {n} من {total}", done: "أُضيف {n} عنصر كمسودة.", failed: "تعذرت إضافة {n}: {names}", missing: "غير مضاف", draft: "مسودة", published: "منشور",
    publish: "انشر كل المسودات ({n})", publishText: "سيظهر {n} عنصر لزوار الموقع فورًا، بما فيها المسودات التي عدّلت عليها.", publishing: "جارٍ النشر: {n} من {total}", publishDone: "نُشر {n} عنصر.", publishFailed: "تعذر نشر {n}: {names}", interrupted: "انقطع الاتصال. ما اكتمل محفوظ. عندما يعود الإنترنت حدّث الصفحة واضغط الزر مرة أخرى ليكمل من حيث توقف.",
  },
  media: { title: "مكتبة الوسائط", subtitle: "الصور المرفوعة لمحتوى الموقع.", upload: "رفع صور", choose: "اختر صورة", empty: "لم تُرفع أي صورة بعد.", deleteTitle: "حذف الصورة؟", deleteText: "سيُحذف الملف نهائيًا.", inUse: "هذه الصورة مستخدمة في محتوى الموقع، لذلك لم تُحذف.", uploaded: "تم رفع الصور.", copy: "نسخ الرابط", copied: "تم النسخ." },
};
export default cms;

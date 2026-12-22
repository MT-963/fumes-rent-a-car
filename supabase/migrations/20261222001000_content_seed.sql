-- =====================================================================
-- FUMES RENT A CAR: starting categories and the services Mahmud confirmed
-- on 22 December 2026. Existing rows are never changed. No conditions,
-- prices, limits or reply times are stated: none have been confirmed.
-- =====================================================================
insert into public.content_categories (kind, slug, name_tr, name_ar, name_en, display_order) values
  ('faq','general','Genel kiralama bilgileri','معلومات عامة عن التأجير','General rental information',1),
  ('faq','driver-requirements','Sürücü koşulları','شروط السائق','Driver requirements',2),
  ('faq','documents','Belgeler','المستندات','Documents',3),
  ('faq','insurance','Sigorta','التأمين','Insurance',4),
  ('faq','mileage','Kilometre','الكيلومترات','Mileage',5),
  ('faq','payment-deposit','Ödeme ve depozito','الدفع والتأمين المالي','Payment and deposit',6),
  ('faq','airport','Havalimanı teslimatı','الاستلام من المطار','Airport pickup',7),
  ('faq','rental-duration','Kiralama süresi','مدة الإيجار','Rental duration',8),
  ('faq','vehicle-selection','Araç seçimi','اختيار السيارة','Choosing a vehicle',9),
  ('faq','road-conditions','Yol ve seyahat koşulları','الطرق وظروف السفر','Roads and travel conditions',10),
  ('faq','accidents-emergencies','Kaza ve acil durumlar','الحوادث والطوارئ','Accidents and emergencies',11),
  ('faq','vehicle-return','Araç iadesi','إرجاع السيارة','Vehicle return',12),
  ('faq','customer-support','Müşteri desteği','دعم العملاء','Customer support',13),
  ('blog','car-rental','Araç kiralama','تأجير السيارات','Car rental',1),
  ('blog','destinations','Gezi rehberleri','أدلة الوجهات','Destination guides',2),
  ('blog','itineraries','Rotalar ve planlama','البرامج والتخطيط','Itineraries and planning',3),
  ('gallery','vehicles','Araçlar','السيارات','Vehicles',1),
  ('gallery','interiors','İç mekân','المقصورة الداخلية','Interiors',2),
  ('gallery','travel','Karadeniz','الشمال التركي','Northern Türkiye',3),
  ('gallery','company','FUMES','فيوميس','FUMES',4)
on conflict (kind, slug) do nothing;

with s(slug, icon, featured, published, ord, tr_t, tr_d, ar_t, ar_d, en_t, en_d) as (values
  ('airport-delivery','plane',true,true,1,
   'Havalimanı teslimatı','Aracınızı Trabzon veya Rize-Artvin Havalimanı''nda teslim alıp aynı yerde bırakabilirsiniz.',
   'التسليم في المطار','استلم سيارتك في مطار طرابزون أو مطار ريزة أرتفين، وأعدها في المكان نفسه.',
   'Airport handover','Collect and return your car at Trabzon Airport or Rize-Artvin Airport.'),
  ('hotel-delivery','hotel',true,true,2,
   'Otele teslimat','Aracı konakladığınız otelde teslim alabilirsiniz. Otelinizin adını yazın, ayrıntıları birlikte netleştirelim.',
   'التسليم في الفندق','يمكنك استلام السيارة من فندقك. أرسل لنا اسم الفندق لنرتب التفاصيل معك.',
   'Hotel handover','Have the car brought to your hotel. Send us its name and we will arrange the details with you.'),
  ('full-insurance','shield-check',true,true,3,
   'Tam sigorta','Araçlarımız tam sigortalı kiralanır. Poliçenin kapsamını teslimattan önce bize sorabilirsiniz.',
   'تأمين شامل','سياراتنا تُؤجَّر بتأمين شامل. اسألنا عن تفاصيل التغطية قبل الاستلام.',
   'Full insurance','Our cars are rented with full insurance. Ask us what the policy covers before you collect.'),
  ('unlimited-mileage','gauge',true,true,4,
   'Sınırsız kilometre','Rotanızı kilometre hesabı yapmadan planlayın.',
   'كيلومترات غير محدودة','خطط لمسارك دون حساب الكيلومترات.',
   'Unlimited mileage','Plan your route without counting kilometres.'),
  ('support-24-7','headset',true,true,5,
   '7/24 destek','Kiralama süresince günün her saatinde bize ulaşabilirsiniz.',
   'دعم على مدار الساعة','يمكنك التواصل معنا في أي ساعة طوال مدة الإيجار.',
   '24/7 support','Reach us at any hour while you have the car.'),
  ('arabic-support','languages',false,true,6,
   'Arapça destek','Arapça konuşan ekibimizle kendi dilinizde yazışabilirsiniz.',
   'دعم باللغة العربية','تواصل معنا بالعربية من أول رسالة حتى إعادة السيارة.',
   'Arabic-speaking support','Write to us in Arabic, from the first message to the return of the car.'),
  ('roadside-assistance','wrench',false,true,7,
   'Yol yardımı','Yolda bir sorun yaşarsanız bizi arayın, size yardımcı olalım.',
   'المساعدة على الطريق','إذا واجهت مشكلة على الطريق فاتصل بنا وسنساعدك.',
   'Roadside assistance','If something goes wrong on the road, call us and we will help.'),
  ('daily-weekly-monthly','calendar-days',false,true,8,
   'Günlük, haftalık ve aylık kiralama','Birkaç günlük gezi için de bir aylık konaklama için de araç kiralayabilirsiniz.',
   'تأجير يومي وأسبوعي وشهري','استأجر السيارة لرحلة من بضعة أيام أو لإقامة تمتد شهرًا.',
   'Daily, weekly and monthly rental','Rent for a trip of a few days or a stay of a month.'),
  ('long-term-rental','calendar-range',false,false,9,
   'Uzun dönem kiralama','Bir aydan uzun kiralamalar için bizimle görüşün.',
   'تأجير طويل الأمد','تواصل معنا للإيجار لأكثر من شهر.',
   'Long-term rental','Talk to us about rentals longer than a month.')
),
ins as (
  insert into public.services (slug, icon, is_featured, is_published, display_order)
  select slug, icon, featured, published, ord from s
  on conflict (slug) do nothing
  returning id, slug
)
insert into public.service_translations (item_id, locale, title, description)
select ins.id, l.locale, l.title, l.description
from ins join s using (slug),
lateral (values ('tr', s.tr_t, s.tr_d), ('ar', s.ar_t, s.ar_d), ('en', s.en_t, s.en_d)) as l(locale, title, description);

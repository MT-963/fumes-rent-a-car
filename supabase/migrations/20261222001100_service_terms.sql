-- =====================================================================
-- Service texts brought in line with the rental terms Mahmud gave on
-- 22 December 2026. Only the original starting text is replaced: a
-- description that was edited in the admin panel is left as it is.
-- The first version of this file called delivery free at both airports;
-- that text is replaced as well.
-- =====================================================================
with t(slug, locale, old_text, new_text) as (values
  ('airport-delivery','tr',
   'Aracınızı Trabzon veya Rize-Artvin Havalimanı''nda teslim alıp aynı yerde bırakabilirsiniz.',
   'Trabzon Havalimanı''nda teslimat ücretsizdir. Rize-Artvin Havalimanı''nda teslimat ücretlidir, tutarı önceden bildiririz. Günün her saatinde teslim alıp aynı yerde bırakabilirsiniz.'),
  ('airport-delivery','ar',
   'استلم سيارتك في مطار طرابزون أو مطار ريزة أرتفين، وأعدها في المكان نفسه.',
   'التسليم في مطار طرابزون مجاني. التسليم في مطار ريزة أرتفين مدفوع، ونخبرك بالمبلغ مسبقًا. يمكنك الاستلام في أي ساعة والإرجاع في المكان نفسه.'),
  ('airport-delivery','en',
   'Collect and return your car at Trabzon Airport or Rize-Artvin Airport.',
   'Handover at Trabzon Airport is free. Handover at Rize-Artvin Airport is charged, and we tell you the amount in advance. Collect at any hour and return the car there.'),
  ('airport-delivery','tr',
   'Aracınızı Trabzon veya Rize-Artvin Havalimanı''nda günün her saatinde ücretsiz teslim alıp aynı yerde bırakabilirsiniz.',
   'Trabzon Havalimanı''nda teslimat ücretsizdir. Rize-Artvin Havalimanı''nda teslimat ücretlidir, tutarı önceden bildiririz. Günün her saatinde teslim alıp aynı yerde bırakabilirsiniz.'),
  ('airport-delivery','ar',
   'استلم سيارتك مجانًا في مطار طرابزون أو مطار ريزة أرتفين في أي ساعة، وأعدها في المكان نفسه.',
   'التسليم في مطار طرابزون مجاني. التسليم في مطار ريزة أرتفين مدفوع، ونخبرك بالمبلغ مسبقًا. يمكنك الاستلام في أي ساعة والإرجاع في المكان نفسه.'),
  ('airport-delivery','en',
   'Collect your car free of charge at Trabzon Airport or Rize-Artvin Airport, at any hour, and return it there.',
   'Handover at Trabzon Airport is free. Handover at Rize-Artvin Airport is charged, and we tell you the amount in advance. Collect at any hour and return the car there.'),
  ('hotel-delivery','tr',
   'Aracı konakladığınız otelde teslim alabilirsiniz. Otelinizin adını yazın, ayrıntıları birlikte netleştirelim.',
   'Aracı konakladığınız otelde teslim alabilirsiniz. Ücret, otelin ofisimize uzaklığına göre hesaplanır. Otelinizin adını yazın, tutarı önceden bildirelim.'),
  ('hotel-delivery','ar',
   'يمكنك استلام السيارة من فندقك. أرسل لنا اسم الفندق لنرتب التفاصيل معك.',
   'يمكنك استلام السيارة من فندقك. تُحسب الأجرة حسب بُعد الفندق عن مكتبنا. أرسل لنا اسم الفندق لنخبرك بها مسبقًا.'),
  ('hotel-delivery','en',
   'Have the car brought to your hotel. Send us its name and we will arrange the details with you.',
   'Have the car brought to your hotel. The charge depends on how far the hotel is from our office. Send us its name and we will tell you the amount in advance.'),
  ('full-insurance','tr',
   'Araçlarımız tam sigortalı kiralanır. Poliçenin kapsamını teslimattan önce bize sorabilirsiniz.',
   'Araçlarımız tam sigortalı kiralanır. Lastik, cam, ayna ve araç altı kapsam dışındadır. Size düşen payı rezervasyon sırasında açıklarız.'),
  ('full-insurance','ar',
   'سياراتنا تُؤجَّر بتأمين شامل. اسألنا عن تفاصيل التغطية قبل الاستلام.',
   'سياراتنا تُؤجَّر بتأمين شامل لا يغطي الإطارات والزجاج والمرايا وأسفل السيارة. نشرح لك نسبة التحمل عند الحجز.'),
  ('full-insurance','en',
   'Our cars are rented with full insurance. Ask us what the policy covers before you collect.',
   'Our cars are rented with full insurance. Tyres, glass, mirrors and the underbody are not covered. We explain your share of any damage when you book.'),
  ('unlimited-mileage','tr',
   'Rotanızı kilometre hesabı yapmadan planlayın.',
   'Kuzey Türkiye içindeki rotanızı kilometre hesabı yapmadan planlayın. Araçlar bu bölgenin dışına çıkarılamaz.'),
  ('unlimited-mileage','ar',
   'خطط لمسارك دون حساب الكيلومترات.',
   'خطط لمسارك داخل الشمال التركي دون حساب الكيلومترات. لا يُسمح بالقيادة خارج هذه المنطقة.'),
  ('unlimited-mileage','en',
   'Plan your route without counting kilometres.',
   'Plan your route within northern Türkiye without counting kilometres. The cars may not be driven outside the region.')
)
update public.service_translations st
set description = t.new_text
from t join public.services s on s.slug = t.slug
where st.item_id = s.id and st.locale::text = t.locale and st.description = t.old_text;

-- The home page shows the title alone, so the region belongs in the title.
with t(locale, old_title, new_title) as (values
  ('tr','Sınırsız kilometre','Kuzey Türkiye''de sınırsız kilometre'),
  ('ar','كيلومترات غير محدودة','كيلومترات غير محدودة في الشمال التركي'),
  ('en','Unlimited mileage','Unlimited mileage in northern Türkiye')
)
update public.service_translations st
set title = t.new_title
from t join public.services s on s.slug = 'unlimited-mileage'
where st.item_id = s.id and st.locale::text = t.locale and st.title = t.old_title;

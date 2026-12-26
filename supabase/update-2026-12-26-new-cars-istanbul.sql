-- FUMES, 2026-12-26. Run AFTER the new site version is published. Safe to run twice.
-- Adds two cars (Ford Tourneo Courier, Volkswagen Amarok) with their photos,
-- updates the driving-area texts for cars collected in Istanbul,
-- adds the suitcase numbers of the two cars, and sets the site address to https://www.fumescarrental.com.
-- No table, policy or existing car is changed or deleted. Texts edited by hand since are left alone.
begin;

insert into public.vehicles (id, brand, model, slug, model_year, category, transmission, fuel_type, passenger_capacity, doors, air_conditioning, show_price, is_active, is_featured, display_order)
values ('11d5f0a6-6c3e-4c0e-9a55-2f2b6c1e0001', 'Ford', 'Tourneo Courier', 'ford-tourneo-courier', 2026, 'minivan', 'automatic', 'petrol', 5, 5, true, false, true, true, 5)
on conflict do nothing;
insert into public.vehicle_translations (vehicle_id, locale, name)
select v.id, t.locale, t.name from public.vehicles v,
  (values ('tr', 'Ford Tourneo Courier'), ('ar', 'فورد تورنيو كورير'), ('en', 'Ford Tourneo Courier')) as t(locale, name)
where v.id = '11d5f0a6-6c3e-4c0e-9a55-2f2b6c1e0001' on conflict do nothing;
insert into public.vehicle_images (vehicle_id, storage_path, width, height, is_primary, display_order)
select v.id, t.path, 2400, 1350, t.ord = 0, t.ord from public.vehicles v,
  (values ('/content/vehicles/ford-tourneo-courier-exterior.webp', 0), ('/content/vehicles/ford-tourneo-courier-dashboard.webp', 1), ('/content/vehicles/ford-tourneo-courier-rear-seats.webp', 2), ('/content/vehicles/ford-tourneo-courier-boot.webp', 3)) as t(path, ord)
where v.id = '11d5f0a6-6c3e-4c0e-9a55-2f2b6c1e0001' and not exists (select 1 from public.vehicle_images x where x.vehicle_id = v.id)
on conflict do nothing;

insert into public.vehicles (id, brand, model, slug, model_year, category, transmission, fuel_type, passenger_capacity, doors, air_conditioning, show_price, is_active, is_featured, display_order)
values ('11d5f0a6-6c3e-4c0e-9a55-2f2b6c1e0002', 'Volkswagen', 'Amarok', 'volkswagen-amarok', null, 'pickup', 'automatic', 'diesel', 5, 4, true, false, true, true, 6)
on conflict do nothing;
insert into public.vehicle_translations (vehicle_id, locale, name)
select v.id, t.locale, t.name from public.vehicles v,
  (values ('tr', 'Volkswagen Amarok'), ('ar', 'فولكس فاجن أماروك'), ('en', 'Volkswagen Amarok')) as t(locale, name)
where v.id = '11d5f0a6-6c3e-4c0e-9a55-2f2b6c1e0002' on conflict do nothing;
insert into public.vehicle_images (vehicle_id, storage_path, width, height, is_primary, display_order)
select v.id, t.path, 2400, 1350, t.ord = 0, t.ord from public.vehicles v,
  (values ('/content/vehicles/volkswagen-amarok-front.webp', 0), ('/content/vehicles/volkswagen-amarok-rear.webp', 1), ('/content/vehicles/volkswagen-amarok-front-seats.webp', 2), ('/content/vehicles/volkswagen-amarok-rear-seats.webp', 3), ('/content/vehicles/volkswagen-amarok-bed.webp', 4)) as t(path, ord)
where v.id = '11d5f0a6-6c3e-4c0e-9a55-2f2b6c1e0002' and not exists (select 1 from public.vehicle_images x where x.vehicle_id = v.id)
on conflict do nothing;

-- Questions and answers
update public.faq_translations set answer = replace(answer, 'Türkiye''nin kuzeyinde. Trabzon, Rize ve çevresini rahatça gezebilirsiniz. Araçlar bölge dışına ve yurt dışına çıkarılamıyor.', 'Aracı Kuzey Türkiye''de teslim alırsanız araç bu bölgede kalır: Trabzon, Rize ve çevresini rahatça gezebilirsiniz. İstanbul''da teslim alırsanız rotanızı yazın, kullanım bölgesini ve kilometreyi teklifte netleştirelim. Araçlar yurt dışına çıkarılamıyor.')
where id = 'd65feeea-40cd-45d4-abc1-8c6a27a8d3a9' and strpos(answer, 'Türkiye''nin kuzeyinde. Trabzon, Rize ve çevresini rahatça gezebilirsiniz. Araçlar bölge dışına ve yurt dışına çıkarılamıyor.') > 0;
update public.faq_translations set answer = replace(answer, 'في مناطق الشمال التركي، ومنها طرابزون وريزا وما حولهما. ولا يُسمح بالخروج بالسيارة من المنطقة ولا من تركيا.', 'إذا استلمت السيارة في الشمال التركي فإنها تبقى فيه، ويشمل ذلك طرابزون وريزا وما حولهما. وإذا استلمتها في إسطنبول فاكتب لنا مسارك لنتفق معك على منطقة القيادة والكيلومترات في عرض السعر. ولا يُسمح بالخروج بالسيارة من تركيا.')
where id = '8f962bf0-77f4-464a-b522-c6217cef68e6' and strpos(answer, 'في مناطق الشمال التركي، ومنها طرابزون وريزا وما حولهما. ولا يُسمح بالخروج بالسيارة من المنطقة ولا من تركيا.') > 0;
update public.faq_translations set answer = replace(answer, 'In northern Türkiye, which includes Trabzon, Rize and the area around them. The car may not leave the region or the country.', 'A car collected in northern Türkiye stays there, which includes Trabzon, Rize and the area around them. If you collect it in Istanbul, send us your route and we will agree the driving area and kilometres in the quote. The car may not leave the country.')
where id = '12e92b65-65f4-4bc5-83b7-771f8780e8dc' and strpos(answer, 'In northern Türkiye, which includes Trabzon, Rize and the area around them. The car may not leave the region or the country.') > 0;
update public.faq_translations set answer = replace(answer, 'Araçlarımız bu bölgenin dışında kullanılamıyor.', 'Bu bölgede teslim alınan araçlar bölge dışında kullanılamıyor. İstanbul''da teslim alınan araçlarda kilometre koşulunu teklifte yazıyoruz.')
where id = '62d7f5fe-c003-457c-9e5a-c37a4d41b7fb' and strpos(answer, 'Araçlarımız bu bölgenin dışında kullanılamıyor.') > 0;
update public.faq_translations set answer = replace(answer, 'والقيادة خارج هذه المنطقة غير مسموحة.', 'والسيارة التي تستلمها فيه لا تخرج منه. أما السيارة التي تستلمها في إسطنبول فنكتب شرط الكيلومترات في عرض السعر.')
where id = '74a8a0ca-435b-4e79-a788-6df03405b3f4' and strpos(answer, 'والقيادة خارج هذه المنطقة غير مسموحة.') > 0;
update public.faq_translations set answer = replace(answer, 'Our cars may not be driven outside that area.', 'A car collected there may not be driven outside that area. For cars collected in Istanbul, the quote states the kilometre terms.')
where id = '7ef6726d-7631-459f-8157-3b08170ec04b' and strpos(answer, 'Our cars may not be driven outside that area.') > 0;
update public.faq_translations set answer = replace(answer, 'Rize-Artvin Havalimanı''nda ücretli.', 'Rize-Artvin Havalimanı''nda ücretli. İstanbul Havalimanı ve Sabiha Gökçen Havalimanı''nda da teslim ediyoruz, koşulları teklifte yazıyoruz.')
where id = '6c7f6a46-2b6c-4f4a-94d6-e3d7bed2ef70' and strpos(answer, 'Rize-Artvin Havalimanı''nda ücretli.') > 0 and strpos(answer, 'Rize-Artvin Havalimanı''nda ücretli. İstanbul Havalimanı ve Sabiha Gökçen Havalimanı''nda da teslim ediyoruz, koşulları teklifte yazıyoruz.') = 0;
update public.faq_translations set answer = replace(answer, 'وفي مطار ريزا-أرتفين بأجرة توصيل.', 'وفي مطار ريزا-أرتفين بأجرة توصيل. ونسلّم أيضًا في مطار إسطنبول ومطار صبيحة كوكجن، ونكتب الشروط في عرض السعر.')
where id = 'a4b5dac5-3e51-4385-be77-a99526c1e7b5' and strpos(answer, 'وفي مطار ريزا-أرتفين بأجرة توصيل.') > 0 and strpos(answer, 'وفي مطار ريزا-أرتفين بأجرة توصيل. ونسلّم أيضًا في مطار إسطنبول ومطار صبيحة كوكجن، ونكتب الشروط في عرض السعر.') = 0;
update public.faq_translations set answer = replace(answer, 'at Rize-Artvin Airport for a delivery charge.', 'at Rize-Artvin Airport for a delivery charge. We also hand over at Istanbul Airport and Sabiha Gökçen Airport, with the terms stated in the quote.')
where id = 'd1aebb40-86fc-4a0b-9f56-8be6b7688953' and strpos(answer, 'at Rize-Artvin Airport for a delivery charge.') > 0 and strpos(answer, 'at Rize-Artvin Airport for a delivery charge. We also hand over at Istanbul Airport and Sabiha Gökçen Airport, with the terms stated in the quote.') = 0;
update public.faq_translations set answer = replace(answer, 'Rize-Artvin Havalimanı''na teslimat ücretli.', 'Rize-Artvin Havalimanı''na teslimat ücretli. İstanbul havalimanları için tutarı sorun, teklifte yazalım.')
where id = '60774ce0-ad2f-48e9-8b23-a9ea6804ac3f' and strpos(answer, 'Rize-Artvin Havalimanı''na teslimat ücretli.') > 0 and strpos(answer, 'Rize-Artvin Havalimanı''na teslimat ücretli. İstanbul havalimanları için tutarı sorun, teklifte yazalım.') = 0;
update public.faq_translations set answer = replace(answer, 'وإلى مطار ريزا-أرتفين بأجرة.', 'وإلى مطار ريزا-أرتفين بأجرة. أما مطارا إسطنبول فاسألنا عن المبلغ لنكتبه في عرض السعر.')
where id = '577c1aff-1de5-4605-a9ba-3adadbfe99e3' and strpos(answer, 'وإلى مطار ريزا-أرتفين بأجرة.') > 0 and strpos(answer, 'وإلى مطار ريزا-أرتفين بأجرة. أما مطارا إسطنبول فاسألنا عن المبلغ لنكتبه في عرض السعر.') = 0;
update public.faq_translations set answer = replace(answer, 'Delivery to Rize-Artvin Airport is charged.', 'Delivery to Rize-Artvin Airport is charged. For the Istanbul airports, ask us and the quote will state the amount.')
where id = 'f5a511f0-4d9f-42e9-8d17-bc9f44c57590' and strpos(answer, 'Delivery to Rize-Artvin Airport is charged.') > 0 and strpos(answer, 'Delivery to Rize-Artvin Airport is charged. For the Istanbul airports, ask us and the quote will state the amount.') = 0;
update public.faq_translations set answer = replace(answer, 'yine buralarda geri alıyoruz.', 'yine buralarda geri alıyoruz. İstanbul Havalimanı ve Sabiha Gökçen Havalimanı''nda da teslim ediyoruz, koşulları teklifte yazıyoruz.')
where id = '36cfcae5-90ed-4a95-b4a1-8d0d871ad3e1' and strpos(answer, 'yine buralarda geri alıyoruz.') > 0 and strpos(answer, 'yine buralarda geri alıyoruz. İstanbul Havalimanı ve Sabiha Gökçen Havalimanı''nda da teslim ediyoruz, koşulları teklifte yazıyoruz.') = 0;
update public.faq_translations set answer = replace(answer, 'وفي الفنادق داخل المدينتين.', 'وفي الفنادق داخل المدينتين. ونسلّم أيضًا في مطار إسطنبول ومطار صبيحة كوكجن، ونكتب الشروط في عرض السعر.')
where id = '52ddbce2-a26e-4c53-b8a3-afa373496e72' and strpos(answer, 'وفي الفنادق داخل المدينتين.') > 0 and strpos(answer, 'وفي الفنادق داخل المدينتين. ونسلّم أيضًا في مطار إسطنبول ومطار صبيحة كوكجن، ونكتب الشروط في عرض السعر.') = 0;
update public.faq_translations set answer = replace(answer, 'and at hotels in both cities.', 'and at hotels in both cities. We also hand over at Istanbul Airport and Sabiha Gökçen Airport, with the terms stated in the quote.')
where id = 'a5faad82-a7c7-4134-a140-d131f150cefc' and strpos(answer, 'and at hotels in both cities.') > 0 and strpos(answer, 'and at hotels in both cities. We also hand over at Istanbul Airport and Sabiha Gökçen Airport, with the terms stated in the quote.') = 0;
-- Services
update public.service_translations set title = replace(title, 'Kuzey Türkiye''de sınırsız kilometre', 'Karadeniz Bölgesi''nde sınırsız kilometre')
where id = '9369d192-f381-41c4-9a3f-43e5e827b3b0' and strpos(title, 'Kuzey Türkiye''de sınırsız kilometre') > 0;
update public.service_translations set description = replace(description, 'Kuzey Türkiye içindeki rotanızı kilometre hesabı yapmadan planlayın. Araçlar bu bölgenin dışına çıkarılamaz.', 'Karadeniz Bölgesi içindeki rotanızı kilometre hesabı yapmadan planlayın. Bu bölgede teslim alınan araçlar bölge dışına çıkarılamaz.')
where id = '9369d192-f381-41c4-9a3f-43e5e827b3b0' and strpos(description, 'Kuzey Türkiye içindeki rotanızı kilometre hesabı yapmadan planlayın. Araçlar bu bölgenin dışına çıkarılamaz.') > 0;
update public.service_translations set description = replace(description, 'لا يُسمح بالقيادة خارج هذه المنطقة.', 'السيارة التي تستلمها في هذه المنطقة تبقى داخلها.')
where id = '783d2d56-2e88-4edd-a3f3-63473ebfb1a4' and strpos(description, 'لا يُسمح بالقيادة خارج هذه المنطقة.') > 0;
update public.service_translations set description = replace(description, 'The cars may not be driven outside the region.', 'Cars collected in the region stay inside it.')
where id = '147f5595-44bc-4f93-ba43-28e8595c3a83' and strpos(description, 'The cars may not be driven outside the region.') > 0;
update public.service_translations set description = replace(description, 'tutarı önceden bildiririz.', 'tutarı önceden bildiririz. İstanbul Havalimanı ve Sabiha Gökçen Havalimanı''nda da teslim ediyoruz, koşulları teklifte yazıyoruz.')
where id = '9cd18220-5787-4861-8342-d7ad262ce6bb' and strpos(description, 'tutarı önceden bildiririz.') > 0 and strpos(description, 'tutarı önceden bildiririz. İstanbul Havalimanı ve Sabiha Gökçen Havalimanı''nda da teslim ediyoruz, koşulları teklifte yazıyoruz.') = 0;
update public.service_translations set description = replace(description, 'ونخبرك بالمبلغ مسبقًا.', 'ونخبرك بالمبلغ مسبقًا. ونسلّم أيضًا في مطار إسطنبول ومطار صبيحة كوكجن، ونكتب الشروط في عرض السعر.')
where id = 'b9b1085c-dc2f-40d2-a5de-468e996d817a' and strpos(description, 'ونخبرك بالمبلغ مسبقًا.') > 0 and strpos(description, 'ونخبرك بالمبلغ مسبقًا. ونسلّم أيضًا في مطار إسطنبول ومطار صبيحة كوكجن، ونكتب الشروط في عرض السعر.') = 0;
update public.service_translations set description = replace(description, 'and we tell you the amount in advance.', 'and we tell you the amount in advance. We also hand over at Istanbul Airport and Sabiha Gökçen Airport, with the terms stated in the quote.')
where id = '9a005b9a-46f9-4665-bc7a-b27d202f2bfd' and strpos(description, 'and we tell you the amount in advance.') > 0 and strpos(description, 'and we tell you the amount in advance. We also hand over at Istanbul Airport and Sabiha Gökçen Airport, with the terms stated in the quote.') = 0;
-- Terms page
update public.page_translations set content = replace(content::text, 'Araç yalnızca Türkiye''nin kuzeyinde kullanılabilir. Bu bölge içinde kilometre sınırı yoktur.', 'Türkiye''nin kuzeyinde teslim alınan araç yalnızca bu bölgede kullanılabilir. Bu bölge içinde kilometre sınırı yoktur. İstanbul''da teslim alınan araçlarda kullanım bölgesi ve kilometre teklifte yazar.')::jsonb
where id = '9851cca6-271f-4c6c-abf5-6077d96b3451' and strpos(content::text, 'Araç yalnızca Türkiye''nin kuzeyinde kullanılabilir. Bu bölge içinde kilometre sınırı yoktur.') > 0;
update public.page_translations set content = replace(content::text, 'القيادة مسموحة داخل شمال تركيا فقط، والكيلومترات غير محدودة داخل هذه المنطقة.', 'السيارة المستلمة في شمال تركيا تُقاد داخل هذه المنطقة فقط، والكيلومترات فيها غير محدودة. أما السيارة المستلمة في إسطنبول فتُكتب منطقة القيادة والكيلومترات في عرض السعر.')::jsonb
where id = '629b2548-c807-4d0d-adde-0dfa87fc99d0' and strpos(content::text, 'القيادة مسموحة داخل شمال تركيا فقط، والكيلومترات غير محدودة داخل هذه المنطقة.') > 0;
update public.page_translations set content = replace(content::text, 'The car may be driven only in northern Türkiye. Mileage is unlimited within this region.', 'A car collected in northern Türkiye may be driven only in that region, where mileage is unlimited. For cars collected in Istanbul, the driving area and kilometres are written in the quote.')::jsonb
where id = 'b4ffd6ab-3557-469c-8f81-15ca489c0b35' and strpos(content::text, 'The car may be driven only in northern Türkiye. Mileage is unlimited within this region.') > 0;
-- Articles
update public.blog_post_translations set faqs = replace(faqs::text, 'Araçlarımız bu bölgenin dışında kullanılamıyor.', 'Bu bölgede teslim alınan araçlar bölge dışında kullanılamıyor.')::jsonb
where id = 'd1b3ce3c-a01f-487b-843e-5ca43822cccf' and strpos(faqs::text, 'Araçlarımız bu bölgenin dışında kullanılamıyor.') > 0;
update public.blog_post_translations set faqs = replace(faqs::text, 'Bizim araçlarımızla gidilemiyor. Araçlar yalnızca Kuzey Türkiye''de kullanılabiliyor', 'Kuzey Türkiye''de teslim aldığınız araçla gidilemiyor. Araç bu bölgede kalıyor')::jsonb
where id = 'd1b3ce3c-a01f-487b-843e-5ca43822cccf' and strpos(faqs::text, 'Bizim araçlarımızla gidilemiyor. Araçlar yalnızca Kuzey Türkiye''de kullanılabiliyor') > 0;
update public.blog_post_translations set faqs = replace(faqs::text, 'والقيادة خارج هذه المنطقة غير مسموحة بسياراتنا.', 'والسيارة المستلمة في هذه المنطقة لا تخرج منها.')::jsonb
where id = '8eb9855b-47b1-44df-8fd1-4ebf8e6aaee5' and strpos(faqs::text, 'والقيادة خارج هذه المنطقة غير مسموحة بسياراتنا.') > 0;
update public.blog_post_translations set faqs = replace(faqs::text, 'ليس بسياراتنا، فالقيادة مسموحة في الشمال التركي فقط، وفيه وحده الكيلومترات مفتوحة.', 'ليس بسيارة استلمتها في الشمال التركي، فهي تبقى داخله، وفيه وحده الكيلومترات مفتوحة.')::jsonb
where id = '8eb9855b-47b1-44df-8fd1-4ebf8e6aaee5' and strpos(faqs::text, 'ليس بسياراتنا، فالقيادة مسموحة في الشمال التركي فقط، وفيه وحده الكيلومترات مفتوحة.') > 0;
update public.blog_post_translations set faqs = replace(faqs::text, 'Our cars may not be driven outside that area.', 'A car collected there may not be driven outside that area.')::jsonb
where id = '2ad1c2d6-d63b-48cd-b6c8-7f7d851701a0' and strpos(faqs::text, 'Our cars may not be driven outside that area.') > 0;
update public.blog_post_translations set faqs = replace(faqs::text, 'Not with our cars. They may be driven in northern Türkiye only', 'Not in a car collected in northern Türkiye. It stays in that region')::jsonb
where id = '2ad1c2d6-d63b-48cd-b6c8-7f7d851701a0' and strpos(faqs::text, 'Not with our cars. They may be driven in northern Türkiye only') > 0;
update public.blog_post_translations set body = replace(body, 'Our cars also stay in northern Türkiye, so Istanbul is not possible.', 'A car collected in northern Türkiye also stays there, so you cannot drive it to Istanbul.')
where id = '2a809ae1-9185-4766-a335-c6246a398490' and strpos(body, 'Our cars also stay in northern Türkiye, so Istanbul is not possible.') > 0;
-- Suitcases (estimate, editable in admin > Settings). Numbers already saved for a car are kept.
insert into public.site_settings (setting_key, setting_value, is_public) values ('inquiry', '{}', true) on conflict (setting_key) do nothing;
update public.site_settings
set setting_value = jsonb_set(setting_value, '{luggage}',
  '{"ford-tourneo-courier": {"large": 4, "small": 2}, "volkswagen-amarok": {"large": 4, "small": 2}}'::jsonb || coalesce(setting_value -> 'luggage', '{}'::jsonb))
where setting_key = 'inquiry';

-- Site address
update public.site_settings set setting_value = jsonb_set(setting_value, '{siteUrl}', '"https://www.fumescarrental.com"')
where setting_key = 'seo' and setting_value ->> 'siteUrl' = 'https://fumescarrental.com';

commit;

-- Check: two cars (4 and 5 photos) and the new address.
select v.slug, v.model_year, v.fuel_type, count(i.id) as photos, (select setting_value -> 'luggage' -> v.slug from public.site_settings where setting_key = 'inquiry') as suitcases, (select setting_value ->> 'siteUrl' from public.site_settings where setting_key = 'seo') as site_url
from public.vehicles v left join public.vehicle_images i on i.vehicle_id = v.id
where v.slug in ('ford-tourneo-courier', 'volkswagen-amarok') group by v.id order by v.display_order;

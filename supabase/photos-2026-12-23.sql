-- Destination photos. Safe to run twice; a cover chosen in the admin panel is kept.
begin;

update public.destinations set cover_path = '/content/hidirnebi-clouds-sea.webp' where slug = 'hidirnebi' and cover_path is null;
update public.destination_translations t set cover_alt = v.alt
from public.destinations d, (values ('tr', 'Bulutların üzerinde Hıdırnebi Yaylası, arkada Karadeniz'), ('ar', 'مرتفعات حيدر نبي فوق السحاب والبحر الأسود في الخلفية'), ('en', 'Hıdırnebi plateau above the clouds, with the Black Sea behind it')) as v(locale, alt)
where t.item_id = d.id and d.slug = 'hidirnebi' and d.cover_path = '/content/hidirnebi-clouds-sea.webp' and t.locale::text = v.locale and t.cover_alt = '';
with photo as (
  insert into public.gallery_items (destination_id, image_path, is_published)
  select d.id, '/content/hidirnebi-plateau.webp', true from public.destinations d
  where d.slug = 'hidirnebi' and not exists (select 1 from public.gallery_items x where x.destination_id = d.id and x.image_path = '/content/hidirnebi-plateau.webp')
  returning id
)
insert into public.gallery_item_translations (item_id, locale, alt)
select photo.id, v.locale, v.alt from photo, (values ('tr', 'Ormanla çevrili Hıdırnebi Yaylası evleri ve aşağıda bulut denizi'), ('ar', 'بيوت مرتفعات حيدر نبي بين الغابات وبحر من السحاب في الأسفل'), ('en', 'Houses on Hıdırnebi plateau among forest, with a sea of clouds below')) as v(locale, alt);

update public.destinations set cover_path = '/content/sera-lake-aerial.webp' where slug = 'sera-lake' and cover_path is null;
update public.destination_translations t set cover_alt = v.alt
from public.destinations d, (values ('tr', 'Yeşil yamaçlar arasında kıvrılan Sera Gölü ve kıyısındaki yol, havadan'), ('ar', 'بحيرة سيرا من الجو بين السفوح الخضراء والطريق على ضفتها'), ('en', 'Sera Lake from the air, winding between green slopes with the road along its shore')) as v(locale, alt)
where t.item_id = d.id and d.slug = 'sera-lake' and d.cover_path = '/content/sera-lake-aerial.webp' and t.locale::text = v.locale and t.cover_alt = '';
with photo as (
  insert into public.gallery_items (destination_id, image_path, is_published)
  select d.id, '/content/sera-lake-park.webp', true from public.destinations d
  where d.slug = 'sera-lake' and not exists (select 1 from public.gallery_items x where x.destination_id = d.id and x.image_path = '/content/sera-lake-park.webp')
  returning id
)
insert into public.gallery_item_translations (item_id, locale, alt)
select photo.id, v.locale, v.alt from photo, (values ('tr', 'Sera Gölü kıyısında çardaklar ve yürüyüş yolu'), ('ar', 'جلسات مسقوفة وممر للمشي في حديقة بحيرة سيرا'), ('en', 'Picnic shelters and a footpath in the park at Sera Lake')) as v(locale, alt);
commit;

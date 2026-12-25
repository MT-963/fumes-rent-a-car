-- Seats and suitcases confirmed by the company on 2026-12-25. Safe to run twice.
begin;

update public.vehicles set passenger_capacity = 5
where slug in ('hyundai-bayon', 'citroen-c5-aircross') and passenger_capacity is distinct from 5;

insert into public.site_settings (setting_key, setting_value, is_public)
values ('inquiry', '{"luggage": {
  "renault-duster":      {"large": 4, "small": 2},
  "dacia-sandero":       {"large": 1, "small": 2},
  "hyundai-bayon":       {"large": 1, "small": 2},
  "citroen-c5-aircross": {"large": 2, "small": 2}
}}'::jsonb, true)
on conflict (setting_key) do update set setting_value = public.site_settings.setting_value || excluded.setting_value;

commit;

select v.slug, v.passenger_capacity as seats, s.setting_value -> 'luggage' -> v.slug as suitcases
from public.vehicles v cross join public.site_settings s
where s.setting_key = 'inquiry' order by v.display_order;

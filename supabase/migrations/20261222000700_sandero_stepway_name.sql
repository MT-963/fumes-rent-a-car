-- The Dacia in the fleet is a Sandero Stepway (confirmed by the owner).
-- Renames it in every language. The address (slug) stays the same.
-- Safe to run more than once: a name that already says Stepway is left alone.

update public.vehicles
set model = 'Sandero Stepway'
where slug = 'dacia-sandero' and model = 'Sandero';

update public.vehicle_translations t
set name = replace(replace(t.name, 'Sandero', 'Sandero Stepway'), 'سانديرو', 'سانديرو ستيبواي')
from public.vehicles v
where v.id = t.vehicle_id
  and v.slug = 'dacia-sandero'
  and t.name !~* '(stepway|ستيبواي)';

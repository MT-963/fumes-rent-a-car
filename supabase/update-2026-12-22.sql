-- FUMES RENT A CAR: update for a database that is already set up.
-- Paste all of this into Supabase > SQL Editor and press Run. Safe to run twice.

begin;

-- =====================================================================
-- FUMES RENT A CAR: managed categories, availability, marketing campaigns
-- Adds to the existing database. No existing row is deleted or changed.
-- Safe to run more than once.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Vehicle categories, editable from /admin/categories
-- ---------------------------------------------------------------------
create table if not exists public.vehicle_categories (
  slug          text primary key check (slug ~ '^[a-z0-9]+(_[a-z0-9]+)*$' and char_length(slug) <= 60),
  name_tr       text not null check (char_length(btrim(name_tr)) between 1 and 60),
  name_ar       text not null check (char_length(btrim(name_ar)) between 1 and 60),
  name_en       text not null check (char_length(btrim(name_en)) between 1 and 60),
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

drop trigger if exists vehicle_categories_updated_at on public.vehicle_categories;
create trigger vehicle_categories_updated_at before update on public.vehicle_categories
  for each row execute function public.set_updated_at();

insert into public.vehicle_categories (slug, name_tr, name_ar, name_en, display_order) values
  ('economy',       'Ekonomik',       'اقتصادية',        'Economy',       1),
  ('compact',       'Kompakt',        'مدمجة',           'Compact',       2),
  ('hatchback',     'Hatchback',      'هاتشباك',         'Hatchback',     3),
  ('sedan',         'Sedan',          'سيدان',           'Sedan',         4),
  ('suv',           'SUV',            'SUV',             'SUV',           5),
  ('crossover',     'Crossover',      'كروس أوفر',       'Crossover',     6),
  ('station_wagon', 'Station Wagon',  'ستيشن واغن',      'Station Wagon', 7),
  ('minivan',       'Minivan',        'ميني فان',        'Minivan',       8),
  ('van',           'Van',            'فان',             'Van',           9),
  ('luxury',        'Lüks',           'فاخرة',           'Luxury',        10),
  ('convertible',   'Cabrio',         'مكشوفة',          'Convertible',   11),
  ('pickup',        'Pick-up',        'بيك أب',          'Pickup',        12)
on conflict (slug) do nothing;

-- The fixed list on vehicles.category becomes a reference to this table.
alter table public.vehicles drop constraint if exists vehicles_category_check;
alter table public.vehicles drop constraint if exists vehicles_category_fkey;
alter table public.vehicles
  add constraint vehicles_category_fkey foreign key (category)
  references public.vehicle_categories (slug) on update cascade on delete restrict;

-- ---------------------------------------------------------------------
-- 2. Availability (empty = nothing is shown on the website)
-- ---------------------------------------------------------------------
alter table public.vehicles add column if not exists availability text;
alter table public.vehicles drop constraint if exists vehicles_availability_check;
alter table public.vehicles add constraint vehicles_availability_check
  check (availability in ('available', 'rented', 'unavailable'));

-- ---------------------------------------------------------------------
-- 3. Marketing Studio: saved designs (never public)
-- ---------------------------------------------------------------------
create table if not exists public.marketing_campaigns (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(btrim(name)) between 1 and 120),
  vehicle_id uuid references public.vehicles (id) on delete set null,
  design     jsonb not null check (jsonb_typeof(design) = 'object' and pg_column_size(design) < 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists marketing_campaigns_vehicle_idx on public.marketing_campaigns (vehicle_id);

drop trigger if exists marketing_campaigns_updated_at on public.marketing_campaigns;
create trigger marketing_campaigns_updated_at before update on public.marketing_campaigns
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 4. Row Level Security and privileges
-- ---------------------------------------------------------------------
alter table public.vehicle_categories  enable row level security;
alter table public.marketing_campaigns enable row level security;

drop policy if exists "vehicle_categories: public read" on public.vehicle_categories;
create policy "vehicle_categories: public read" on public.vehicle_categories
  for select to anon, authenticated using (true);
drop policy if exists "vehicle_categories: admin insert" on public.vehicle_categories;
create policy "vehicle_categories: admin insert" on public.vehicle_categories
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "vehicle_categories: admin update" on public.vehicle_categories;
create policy "vehicle_categories: admin update" on public.vehicle_categories
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "vehicle_categories: admin delete" on public.vehicle_categories;
create policy "vehicle_categories: admin delete" on public.vehicle_categories
  for delete to authenticated using ((select public.is_admin()));

drop policy if exists "marketing_campaigns: admin all" on public.marketing_campaigns;
create policy "marketing_campaigns: admin all" on public.marketing_campaigns
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.vehicle_categories, public.marketing_campaigns from anon, authenticated;
grant select on public.vehicle_categories to anon;
grant select, insert, update, delete on public.vehicle_categories, public.marketing_campaigns to authenticated;

-- ---------------------------------------------------------------------
-- 5. save_vehicle now also stores availability
-- ---------------------------------------------------------------------
create or replace function public.save_vehicle(p_id uuid, p_vehicle jsonb, p_translations jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
  t jsonb;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  if p_id is null then
    insert into public.vehicles (
      brand, model, slug, model_year, category, transmission, fuel_type,
      passenger_capacity, doors, luggage_capacity, air_conditioning,
      daily_price, currency, show_price, is_active, is_featured, display_order, availability)
    values (
      p_vehicle->>'brand', p_vehicle->>'model', p_vehicle->>'slug',
      (p_vehicle->>'model_year')::smallint, p_vehicle->>'category',
      p_vehicle->>'transmission', p_vehicle->>'fuel_type',
      (p_vehicle->>'passenger_capacity')::smallint, (p_vehicle->>'doors')::smallint,
      (p_vehicle->>'luggage_capacity')::smallint, (p_vehicle->>'air_conditioning')::boolean,
      (p_vehicle->>'daily_price')::numeric, coalesce(p_vehicle->>'currency','TRY'),
      coalesce((p_vehicle->>'show_price')::boolean, false),
      coalesce((p_vehicle->>'is_active')::boolean, true),
      coalesce((p_vehicle->>'is_featured')::boolean, false),
      coalesce((p_vehicle->>'display_order')::integer, 0),
      p_vehicle->>'availability')
    returning id into v_id;
  else
    update public.vehicles set
      brand              = p_vehicle->>'brand',
      model              = p_vehicle->>'model',
      slug               = p_vehicle->>'slug',
      model_year         = (p_vehicle->>'model_year')::smallint,
      category           = p_vehicle->>'category',
      transmission       = p_vehicle->>'transmission',
      fuel_type          = p_vehicle->>'fuel_type',
      passenger_capacity = (p_vehicle->>'passenger_capacity')::smallint,
      doors              = (p_vehicle->>'doors')::smallint,
      luggage_capacity   = (p_vehicle->>'luggage_capacity')::smallint,
      air_conditioning   = (p_vehicle->>'air_conditioning')::boolean,
      daily_price        = (p_vehicle->>'daily_price')::numeric,
      currency           = coalesce(p_vehicle->>'currency','TRY'),
      show_price         = coalesce((p_vehicle->>'show_price')::boolean, false),
      is_active          = coalesce((p_vehicle->>'is_active')::boolean, true),
      is_featured        = coalesce((p_vehicle->>'is_featured')::boolean, false),
      display_order      = coalesce((p_vehicle->>'display_order')::integer, 0),
      availability       = case when p_vehicle ? 'availability'
                                then p_vehicle->>'availability' else availability end
    where id = p_id
    returning id into v_id;

    if v_id is null then
      raise exception 'vehicle not found' using errcode = 'P0002';
    end if;
  end if;

  for t in select * from jsonb_array_elements(p_translations)
  loop
    insert into public.vehicle_translations (vehicle_id, locale, name, description, features)
    values (
      v_id,
      t->>'locale',
      t->>'name',
      nullif(t->>'description',''),
      coalesce(array(select jsonb_array_elements_text(t->'features')), '{}'))
    on conflict (vehicle_id, locale) do update set
      name        = excluded.name,
      description = excluded.description,
      features    = excluded.features;
  end loop;

  return v_id;
end;
$$;

revoke all on function public.save_vehicle(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.save_vehicle(uuid, jsonb, jsonb) to authenticated;

-- Make the API see the new tables immediately.
notify pgrst, 'reload schema';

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

commit;

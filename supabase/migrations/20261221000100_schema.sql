-- =====================================================================
-- FUMES RENT A CAR — core schema
-- Tables: vehicles, vehicle_translations, vehicle_images,
--         site_settings, page_translations, admin_users
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Admin users (who may manage the website)
-- Rows are created manually by the owner via the SQL editor.
-- ---------------------------------------------------------------------
create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

comment on table public.admin_users is
  'Supabase Auth users allowed to manage the website. Insert rows manually (no public registration).';

-- ---------------------------------------------------------------------
-- Vehicles
-- Every specification is optional: never fabricate data.
-- ---------------------------------------------------------------------
create table public.vehicles (
  id                 uuid primary key default gen_random_uuid(),
  brand              text not null check (char_length(brand) between 1 and 60),
  model              text not null check (char_length(model) between 1 and 80),
  slug               text not null unique
                       check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  model_year         smallint check (model_year between 1980 and 2100),
  category           text check (category in (
                       'economy','compact','hatchback','sedan','suv','crossover',
                       'station_wagon','minivan','van','luxury','convertible','pickup')),
  transmission       text check (transmission in ('manual','automatic','semi_automatic')),
  fuel_type          text check (fuel_type in ('petrol','diesel','hybrid','plug_in_hybrid','electric','lpg')),
  passenger_capacity smallint check (passenger_capacity between 1 and 60),
  doors              smallint check (doors between 1 and 10),
  luggage_capacity   smallint check (luggage_capacity between 0 and 5000), -- litres
  air_conditioning   boolean,
  daily_price        numeric(10,2) check (daily_price >= 0),
  currency           text not null default 'TRY' check (currency in ('TRY','EUR','USD','GBP')),
  show_price         boolean not null default false,
  is_active          boolean not null default true,
  is_featured        boolean not null default false,
  display_order      integer not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index vehicles_active_order_idx   on public.vehicles (is_active, display_order, created_at desc);
create index vehicles_featured_idx       on public.vehicles (is_featured) where is_featured;
create index vehicles_category_idx       on public.vehicles (category);

create trigger vehicles_set_updated_at
  before update on public.vehicles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Vehicle translations (tr / ar / en)
-- ---------------------------------------------------------------------
create table public.vehicle_translations (
  id          uuid primary key default gen_random_uuid(),
  vehicle_id  uuid not null references public.vehicles (id) on delete cascade,
  locale      text not null check (locale in ('tr','ar','en')),
  name        text not null check (char_length(name) between 1 and 120),
  description text check (char_length(description) <= 5000),
  features    text[] not null default '{}'
                check (cardinality(features) <= 50),
  updated_at  timestamptz not null default now(),
  unique (vehicle_id, locale)
);

create index vehicle_translations_vehicle_idx on public.vehicle_translations (vehicle_id);

create trigger vehicle_translations_set_updated_at
  before update on public.vehicle_translations
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Vehicle images (files live in Supabase Storage, never as blobs)
-- ---------------------------------------------------------------------
create table public.vehicle_images (
  id            uuid primary key default gen_random_uuid(),
  vehicle_id    uuid not null references public.vehicles (id) on delete cascade,
  storage_path  text not null unique check (char_length(storage_path) <= 400),
  width         integer check (width > 0),
  height        integer check (height > 0),
  is_primary    boolean not null default false,
  display_order integer not null default 0,
  created_at    timestamptz not null default now()
);

create index vehicle_images_vehicle_idx on public.vehicle_images (vehicle_id, display_order);
-- At most one primary image per vehicle
create unique index vehicle_images_one_primary_idx
  on public.vehicle_images (vehicle_id) where is_primary;

-- ---------------------------------------------------------------------
-- Site settings (key / JSON value)
-- ---------------------------------------------------------------------
create table public.site_settings (
  id            uuid primary key default gen_random_uuid(),
  setting_key   text not null unique check (setting_key ~ '^[a-z][a-z0-9_]{1,63}$'),
  setting_value jsonb not null default '{}'::jsonb,
  is_public     boolean not null default true,
  updated_at    timestamptz not null default now()
);

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Editable page content per locale
-- ---------------------------------------------------------------------
create table public.page_translations (
  id         uuid primary key default gen_random_uuid(),
  page_key   text not null check (page_key in ('home','about','contact','footer','privacy','terms')),
  locale     text not null check (locale in ('tr','ar','en')),
  content    jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (page_key, locale)
);

create trigger page_translations_set_updated_at
  before update on public.page_translations
  for each row execute function public.set_updated_at();

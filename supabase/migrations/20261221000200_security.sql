-- =====================================================================
-- FUMES RENT A CAR — Row Level Security & admin functions
-- Visitors (anon) can only READ published content.
-- Only users listed in public.admin_users can write anything.
-- =====================================================================

-- ---------------------------------------------------------------------
-- is_admin(): true when the current JWT user is in admin_users
-- SECURITY DEFINER so it can read admin_users regardless of RLS.
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users au
    where au.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- Enable RLS everywhere
-- ---------------------------------------------------------------------
alter table public.admin_users          enable row level security;
alter table public.vehicles             enable row level security;
alter table public.vehicle_translations enable row level security;
alter table public.vehicle_images       enable row level security;
alter table public.site_settings        enable row level security;
alter table public.page_translations    enable row level security;

-- ---------------------------------------------------------------------
-- admin_users: a signed-in user may see only their own row.
-- No INSERT/UPDATE/DELETE policies => impossible through the API.
-- ---------------------------------------------------------------------
create policy "admin_users: read own row"
  on public.admin_users for select
  to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- vehicles
-- ---------------------------------------------------------------------
create policy "vehicles: public reads active"
  on public.vehicles for select
  to anon, authenticated
  using (is_active or (select public.is_admin()));

create policy "vehicles: admin insert"
  on public.vehicles for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "vehicles: admin update"
  on public.vehicles for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "vehicles: admin delete"
  on public.vehicles for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------
-- vehicle_translations
-- ---------------------------------------------------------------------
create policy "vehicle_translations: public reads active"
  on public.vehicle_translations for select
  to anon, authenticated
  using (
    exists (select 1 from public.vehicles v where v.id = vehicle_id and v.is_active)
    or (select public.is_admin())
  );

create policy "vehicle_translations: admin insert"
  on public.vehicle_translations for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "vehicle_translations: admin update"
  on public.vehicle_translations for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "vehicle_translations: admin delete"
  on public.vehicle_translations for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------
-- vehicle_images
-- ---------------------------------------------------------------------
create policy "vehicle_images: public reads active"
  on public.vehicle_images for select
  to anon, authenticated
  using (
    exists (select 1 from public.vehicles v where v.id = vehicle_id and v.is_active)
    or (select public.is_admin())
  );

create policy "vehicle_images: admin insert"
  on public.vehicle_images for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "vehicle_images: admin update"
  on public.vehicle_images for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "vehicle_images: admin delete"
  on public.vehicle_images for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------
-- site_settings
-- ---------------------------------------------------------------------
create policy "site_settings: public reads public keys"
  on public.site_settings for select
  to anon, authenticated
  using (is_public or (select public.is_admin()));

create policy "site_settings: admin insert"
  on public.site_settings for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "site_settings: admin update"
  on public.site_settings for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "site_settings: admin delete"
  on public.site_settings for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------
-- page_translations
-- ---------------------------------------------------------------------
create policy "page_translations: public read"
  on public.page_translations for select
  to anon, authenticated
  using (true);

create policy "page_translations: admin insert"
  on public.page_translations for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "page_translations: admin update"
  on public.page_translations for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "page_translations: admin delete"
  on public.page_translations for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------
-- Transactional admin helpers (SECURITY INVOKER: RLS still applies,
-- plus an explicit admin check for a clear error message).
-- ---------------------------------------------------------------------

-- Create or update a vehicle and its three translations atomically.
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
      daily_price, currency, show_price, is_active, is_featured, display_order)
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
      coalesce((p_vehicle->>'display_order')::integer, 0))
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
      display_order      = coalesce((p_vehicle->>'display_order')::integer, 0)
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

-- Make one image the primary image of its vehicle.
create or replace function public.set_primary_vehicle_image(p_image_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_vehicle uuid;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  select vehicle_id into v_vehicle from public.vehicle_images where id = p_image_id;
  if v_vehicle is null then
    raise exception 'image not found' using errcode = 'P0002';
  end if;
  update public.vehicle_images set is_primary = false
    where vehicle_id = v_vehicle and is_primary and id <> p_image_id;
  update public.vehicle_images set is_primary = true where id = p_image_id;
end;
$$;

revoke all on function public.set_primary_vehicle_image(uuid) from public, anon;
grant execute on function public.set_primary_vehicle_image(uuid) to authenticated;

-- Reorder rows: p_ids in the desired order. Works for vehicles and images.
create or replace function public.reorder_items(p_table text, p_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if p_table = 'vehicles' then
    update public.vehicles v set display_order = o.ord
      from unnest(p_ids) with ordinality as o(id, ord) where v.id = o.id;
  elsif p_table = 'vehicle_images' then
    update public.vehicle_images i set display_order = o.ord
      from unnest(p_ids) with ordinality as o(id, ord) where i.id = o.id;
  else
    raise exception 'invalid table';
  end if;
end;
$$;

revoke all on function public.reorder_items(text, uuid[]) from public, anon;
grant execute on function public.reorder_items(text, uuid[]) to authenticated;

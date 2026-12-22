-- =====================================================================
-- FUMES RENT A CAR: FAQ, services, blog, destinations, special offers,
-- reviews and gallery.
-- Additive: no existing table, row or policy is removed or changed.
-- Safe to run more than once.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Shared categories (FAQ, blog, blog tags, gallery)
-- ---------------------------------------------------------------------
create table if not exists public.content_categories (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null check (kind in ('faq','blog','tag','gallery')),
  slug          text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name_tr       text not null check (char_length(btrim(name_tr)) between 1 and 80),
  name_ar       text not null check (char_length(btrim(name_ar)) between 1 and 80),
  name_en       text not null check (char_length(btrim(name_en)) between 1 and 80),
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (kind, slug)
);

-- ---------------------------------------------------------------------
-- 2. FAQ
-- ---------------------------------------------------------------------
create table if not exists public.faqs (
  id            uuid primary key default gen_random_uuid(),
  content_key   text unique check (char_length(content_key) <= 160),
  review_status    text not null default 'draft' check (review_status in ('researching','draft','fact_check','company_confirmation','reviewed','ready')),
  category_id   uuid references public.content_categories (id) on delete set null,
  is_featured   boolean not null default false,
  is_published  boolean not null default false,
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create table if not exists public.faq_translations (
  id       uuid primary key default gen_random_uuid(),
  item_id  uuid not null references public.faqs (id) on delete cascade,
  locale   text not null check (locale in ('tr','ar','en')),
  question text not null default '' check (char_length(question) <= 300),
  answer   text not null default '' check (char_length(answer) <= 4000),
  unique (item_id, locale)
);

-- ---------------------------------------------------------------------
-- 3. Services
-- ---------------------------------------------------------------------
create table if not exists public.services (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  icon          text not null default 'shield' check (icon ~ '^[a-z0-9-]{1,40}$'),
  image_path    text check (char_length(image_path) <= 400),
  is_featured   boolean not null default false,
  is_published  boolean not null default false,
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create table if not exists public.service_translations (
  id          uuid primary key default gen_random_uuid(),
  item_id     uuid not null references public.services (id) on delete cascade,
  locale      text not null check (locale in ('tr','ar','en')),
  title       text not null default '' check (char_length(title) <= 120),
  description text not null default '' check (char_length(description) <= 1500),
  unique (item_id, locale)
);

-- ---------------------------------------------------------------------
-- 4. Destinations
-- ---------------------------------------------------------------------
create table if not exists public.destinations (
  id                     uuid primary key default gen_random_uuid(),
  slug                   text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  cover_path             text check (char_length(cover_path) <= 400),
  cover_credit           text check (char_length(cover_credit) <= 300),
  cover_credit_url       text check (cover_credit_url ~ '^https://' and char_length(cover_credit_url) <= 500),
  distance_km            numeric(6,1) check (distance_km >= 0),
  duration_minutes       integer check (duration_minutes between 0 and 2880),
  distance_source_url    text check (distance_source_url ~ '^https://' and char_length(distance_source_url) <= 500),
  latitude               numeric(9,6) check (latitude between -90 and 90),
  longitude              numeric(9,6) check (longitude between -180 and 180),
  maps_url               text check (maps_url ~ '^https://' and char_length(maps_url) <= 500),
  review_status    text not null default 'draft' check (review_status in ('researching','draft','fact_check','company_confirmation','reviewed','ready')),
  last_verified_on       date,
  recommended_categories text[] not null default '{}' check (cardinality(recommended_categories) <= 12),
  is_featured            boolean not null default false,
  is_published           boolean not null default false,
  display_order          integer not null default 0,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
create table if not exists public.destination_translations (
  id              uuid primary key default gen_random_uuid(),
  item_id         uuid not null references public.destinations (id) on delete cascade,
  locale          text not null check (locale in ('tr','ar','en')),
  slug            text check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 160),
  faqs            jsonb not null default '[]' check (jsonb_typeof(faqs) = 'array'),
  whatsapp_message text not null default '' check (char_length(whatsapp_message) <= 500),
  reading_minutes integer not null default 0 check (reading_minutes >= 0),
  name            text not null default '' check (char_length(name) <= 120),
  summary         text not null default '' check (char_length(summary) <= 400),
  body            text not null default '' check (char_length(body) <= 60000),
  tips            text not null default '' check (char_length(tips) <= 4000),
  best_season     text not null default '' check (char_length(best_season) <= 400),
  road_conditions text not null default '' check (char_length(road_conditions) <= 1000),
  start_location  text not null default '' check (char_length(start_location) <= 160),
  cover_alt       text not null default '' check (char_length(cover_alt) <= 300),
  seo_title       text not null default '' check (char_length(seo_title) <= 120),
  seo_description text not null default '' check (char_length(seo_description) <= 320),
  unique (item_id, locale),
  unique (locale, slug)
);
create table if not exists public.destination_vehicles (
  item_id    uuid not null references public.destinations (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  primary key (item_id, vehicle_id)
);
-- Source register: only sources marked public are shown on the page.
create table if not exists public.destination_sources (
  id            uuid primary key default gen_random_uuid(),
  item_id       uuid not null references public.destinations (id) on delete cascade,
  title         text not null check (char_length(btrim(title)) between 1 and 300),
  url           text not null check (url ~ '^https?://' and char_length(url) <= 1000),
  publisher     text not null default '' check (char_length(publisher) <= 200),
  language      text not null default '' check (char_length(language) <= 20),
  claim         text not null default '' check (char_length(claim) <= 1000),
  published_on  text not null default '' check (char_length(published_on) <= 40),
  verified_on   date,
  status        text not null default 'verified' check (status in ('verified','partial','unverified')),
  notes         text not null default '' check (char_length(notes) <= 2000),
  is_public     boolean not null default false,
  display_order integer not null default 0
);
create index if not exists destination_sources_item_idx on public.destination_sources (item_id);
create index if not exists destination_vehicles_vehicle_idx on public.destination_vehicles (vehicle_id);

-- ---------------------------------------------------------------------
-- 5. Blog. A post is public when it is published AND its publication
--    time has passed: scheduling is enforced here, by the database.
-- ---------------------------------------------------------------------
create table if not exists public.blog_posts (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 160),
  category_id      uuid references public.content_categories (id) on delete set null,
  cover_path       text check (char_length(cover_path) <= 400),
  cover_credit     text check (char_length(cover_credit) <= 300),
  cover_credit_url text check (cover_credit_url ~ '^https://' and char_length(cover_credit_url) <= 500),
  og_image_path    text check (char_length(og_image_path) <= 400),
  review_status    text not null default 'draft' check (review_status in ('researching','draft','fact_check','company_confirmation','reviewed','ready')),
  last_verified_on date,
  is_featured      boolean not null default false,
  is_published     boolean not null default false,
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint blog_posts_published_at_check check (not is_published or published_at is not null)
);
create index if not exists blog_posts_published_idx on public.blog_posts (published_at desc) where is_published;
create table if not exists public.blog_post_translations (
  id              uuid primary key default gen_random_uuid(),
  item_id         uuid not null references public.blog_posts (id) on delete cascade,
  locale          text not null check (locale in ('tr','ar','en')),
  slug            text check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 160),
  faqs            jsonb not null default '[]' check (jsonb_typeof(faqs) = 'array'),
  whatsapp_message text not null default '' check (char_length(whatsapp_message) <= 500),
  reading_minutes integer not null default 0 check (reading_minutes >= 0),
  title           text not null default '' check (char_length(title) <= 200),
  excerpt         text not null default '' check (char_length(excerpt) <= 500),
  body            text not null default '' check (char_length(body) <= 200000),
  cover_alt       text not null default '' check (char_length(cover_alt) <= 300),
  seo_title       text not null default '' check (char_length(seo_title) <= 120),
  seo_description text not null default '' check (char_length(seo_description) <= 320),
  unique (item_id, locale),
  unique (locale, slug)
);
create table if not exists public.blog_post_tags (
  item_id uuid not null references public.blog_posts (id) on delete cascade,
  tag_id  uuid not null references public.content_categories (id) on delete cascade,
  primary key (item_id, tag_id)
);
create table if not exists public.blog_post_vehicles (
  item_id    uuid not null references public.blog_posts (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  primary key (item_id, vehicle_id)
);
create table if not exists public.blog_post_destinations (
  item_id        uuid not null references public.blog_posts (id) on delete cascade,
  destination_id uuid not null references public.destinations (id) on delete cascade,
  primary key (item_id, destination_id)
);
create table if not exists public.blog_post_related (
  item_id uuid not null references public.blog_posts (id) on delete cascade,
  post_id uuid not null references public.blog_posts (id) on delete cascade,
  primary key (item_id, post_id),
  check (item_id <> post_id)
);
create index if not exists blog_post_related_post_idx on public.blog_post_related (post_id);
create table if not exists public.blog_post_sources (
  id            uuid primary key default gen_random_uuid(),
  item_id       uuid not null references public.blog_posts (id) on delete cascade,
  title         text not null check (char_length(btrim(title)) between 1 and 300),
  url           text not null check (url ~ '^https?://' and char_length(url) <= 1000),
  publisher     text not null default '' check (char_length(publisher) <= 200),
  language      text not null default '' check (char_length(language) <= 20),
  claim         text not null default '' check (char_length(claim) <= 1000),
  published_on  text not null default '' check (char_length(published_on) <= 40),
  verified_on   date,
  status        text not null default 'verified' check (status in ('verified','partial','unverified')),
  notes         text not null default '' check (char_length(notes) <= 2000),
  is_public     boolean not null default false,
  display_order integer not null default 0
);
create index if not exists blog_post_sources_item_idx on public.blog_post_sources (item_id);
create index if not exists blog_post_tags_tag_idx on public.blog_post_tags (tag_id);
create index if not exists blog_post_vehicles_vehicle_idx on public.blog_post_vehicles (vehicle_id);
create index if not exists blog_post_destinations_destination_idx on public.blog_post_destinations (destination_id);
create index if not exists blog_posts_category_idx on public.blog_posts (category_id);
create index if not exists faqs_category_idx on public.faqs (category_id);

-- ---------------------------------------------------------------------
-- 6. Special offers (campaigns shown on the website)
-- ---------------------------------------------------------------------
create table if not exists public.special_offers (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  image_path       text check (char_length(image_path) <= 400),
  discount_percent numeric(4,1) check (discount_percent > 0 and discount_percent <= 100),
  starts_at        timestamptz,
  ends_at          timestamptz,
  is_published     boolean not null default false,
  is_featured      boolean not null default false,
  display_order    integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint special_offers_dates_check check (starts_at is null or ends_at is null or ends_at > starts_at)
);
create table if not exists public.special_offer_translations (
  id          uuid primary key default gen_random_uuid(),
  item_id     uuid not null references public.special_offers (id) on delete cascade,
  locale      text not null check (locale in ('tr','ar','en')),
  title       text not null default '' check (char_length(title) <= 160),
  description text not null default '' check (char_length(description) <= 2000),
  terms       text not null default '' check (char_length(terms) <= 5000),
  unique (item_id, locale)
);
create table if not exists public.special_offer_vehicles (
  item_id    uuid not null references public.special_offers (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  primary key (item_id, vehicle_id)
);
create index if not exists special_offer_vehicles_vehicle_idx on public.special_offer_vehicles (vehicle_id);

-- ---------------------------------------------------------------------
-- 7. Customer reviews (kept in the language the customer wrote)
-- ---------------------------------------------------------------------
create table if not exists public.reviews (
  id            uuid primary key default gen_random_uuid(),
  author_name   text not null check (char_length(btrim(author_name)) between 1 and 80),
  rating        smallint not null check (rating between 1 and 5),
  body          text not null check (char_length(btrim(body)) between 1 and 3000),
  review_date   date not null,
  photo_path    text check (char_length(photo_path) <= 400),
  source        text not null default 'direct' check (source in ('direct','google','whatsapp','instagram','other')),
  source_url    text check (source_url ~ '^https://' and char_length(source_url) <= 500),
  external_id   text unique check (char_length(external_id) <= 200),
  locale        text not null check (locale in ('tr','ar','en')),
  is_featured   boolean not null default false,
  is_published  boolean not null default false,
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 8. Gallery. Items with a category appear on the gallery page; an item
--    can also belong to one destination or one article.
-- ---------------------------------------------------------------------
create table if not exists public.gallery_items (
  id             uuid primary key default gen_random_uuid(),
  category_id    uuid references public.content_categories (id) on delete set null,
  destination_id uuid references public.destinations (id) on delete set null,
  post_id        uuid references public.blog_posts (id) on delete set null,
  image_path     text not null check (char_length(image_path) between 1 and 400),
  width          integer check (width > 0),
  height         integer check (height > 0),
  video_url      text check (video_url ~ '^https://' and char_length(video_url) <= 500),
  credit         text check (char_length(credit) <= 300),
  credit_url     text check (credit_url ~ '^https://' and char_length(credit_url) <= 500),
  is_published   boolean not null default false,
  display_order  integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create table if not exists public.gallery_item_translations (
  id      uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.gallery_items (id) on delete cascade,
  locale  text not null check (locale in ('tr','ar','en')),
  alt     text not null default '' check (char_length(alt) <= 300),
  caption text not null default '' check (char_length(caption) <= 400),
  unique (item_id, locale)
);
create index if not exists gallery_items_category_idx on public.gallery_items (category_id);
create index if not exists gallery_items_post_idx on public.gallery_items (post_id);
create index if not exists gallery_items_destination_idx on public.gallery_items (destination_id);

-- ---------------------------------------------------------------------
-- 9. updated_at triggers, Row Level Security, privileges
--    Visitors read only published rows (posts and offers also check the
--    time). Translations and links are readable only when their parent is.
--    Writing needs a signed-in user listed in admin_users.
-- ---------------------------------------------------------------------
do $$
declare
  r record;
begin
  for r in select * from (values
    ('content_categories',        'true'),
    ('faqs',                      'is_published'),
    ('services',                  'is_published'),
    ('destinations',              'is_published'),
    ('blog_posts',                'is_published and published_at <= now()'),
    ('special_offers',            'is_published and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())'),
    ('reviews',                   'is_published'),
    -- A photo that only belongs to an article or a destination waits for it.
    ('gallery_items',             'is_published and (category_id is not null or ((post_id is null or exists (select 1 from public.blog_posts p where p.id = post_id)) and (destination_id is null or exists (select 1 from public.destinations d where d.id = destination_id))))'),
    ('faq_translations',          'exists (select 1 from public.faqs p where p.id = item_id)'),
    ('service_translations',      'exists (select 1 from public.services p where p.id = item_id)'),
    ('destination_translations',  'exists (select 1 from public.destinations p where p.id = item_id)'),
    ('destination_vehicles',      'exists (select 1 from public.destinations p where p.id = item_id)'),
    ('blog_post_translations',    'exists (select 1 from public.blog_posts p where p.id = item_id)'),
    ('blog_post_tags',            'exists (select 1 from public.blog_posts p where p.id = item_id)'),
    ('blog_post_vehicles',        'exists (select 1 from public.blog_posts p where p.id = item_id)'),
    ('blog_post_destinations',    'exists (select 1 from public.blog_posts p where p.id = item_id)'),
    ('blog_post_related',         'exists (select 1 from public.blog_posts p where p.id = item_id)'),
    ('blog_post_sources',         'is_public and exists (select 1 from public.blog_posts p where p.id = item_id)'),
    ('destination_sources',       'is_public and exists (select 1 from public.destinations p where p.id = item_id)'),
    ('special_offer_translations','exists (select 1 from public.special_offers p where p.id = item_id)'),
    ('special_offer_vehicles',    'exists (select 1 from public.special_offers p where p.id = item_id)'),
    ('gallery_item_translations', 'exists (select 1 from public.gallery_items p where p.id = item_id)')
  ) as x(tbl, visible)
  loop
    execute format('alter table public.%I enable row level security', r.tbl);
    execute format('drop policy if exists %I on public.%I', r.tbl || ': public read', r.tbl);
    execute format('create policy %I on public.%I for select to anon, authenticated using (%s)', r.tbl || ': public read', r.tbl, r.visible);
    execute format('drop policy if exists %I on public.%I', r.tbl || ': admin all', r.tbl);
    execute format('create policy %I on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', r.tbl || ': admin all', r.tbl);
    execute format('revoke all on public.%I from anon, authenticated', r.tbl);
    execute format('grant select on public.%I to anon', r.tbl);
    execute format('grant select, insert, update, delete on public.%I to authenticated', r.tbl);
    if exists (select 1 from information_schema.columns c where c.table_schema = 'public' and c.table_name = r.tbl and c.column_name = 'updated_at') then
      execute format('drop trigger if exists %I on public.%I', r.tbl || '_updated_at', r.tbl);
      -- For articles and destinations this is the public "last updated" date,
      -- so it moves when the content is saved, not when it is featured or reordered.
      execute format('create trigger %I before update %s on public.%I for each row execute function public.set_updated_at()',
        r.tbl || '_updated_at', case when r.tbl in ('blog_posts','destinations') then 'of slug' else '' end, r.tbl);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 10. Saves an item, its translations and its links in one transaction.
--     Only the collections and link tables listed here are accepted, and
--     only real columns of those tables are written.
-- ---------------------------------------------------------------------
create or replace function public.save_content(
  p_collection text, p_id uuid, p_item jsonb, p_translations jsonb default '[]', p_links jsonb default '{}')
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
  v_cols text;
  v_tr_table text;
  t jsonb;
  l record;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  v_tr_table := case p_collection
    when 'content_categories' then ''
    when 'reviews'            then ''
    when 'faqs'               then 'faq_translations'
    when 'services'           then 'service_translations'
    when 'destinations'       then 'destination_translations'
    when 'blog_posts'         then 'blog_post_translations'
    when 'special_offers'     then 'special_offer_translations'
    when 'gallery_items'      then 'gallery_item_translations'
  end;
  if v_tr_table is null then
    raise exception 'invalid collection';
  end if;

  select string_agg(quote_ident(c.column_name), ', ') into v_cols
    from information_schema.columns c
    where c.table_schema = 'public' and c.table_name = p_collection
      and p_item ? c.column_name::text
      and c.column_name not in ('id', 'created_at', 'updated_at');
  if v_cols is null then
    raise exception 'nothing to save';
  end if;

  if p_id is null then
    execute format('insert into public.%1$I (%2$s) select %2$s from jsonb_populate_record(null::public.%1$I, $1) returning id', p_collection, v_cols)
      into v_id using p_item;
  else
    execute format('update public.%1$I set (%2$s) = (select %2$s from jsonb_populate_record(null::public.%1$I, $1)) where id = $2 returning id', p_collection, v_cols)
      into v_id using p_item, p_id;
    if v_id is null then
      raise exception 'not found' using errcode = 'P0002';
    end if;
  end if;

  if v_tr_table <> '' then
    for t in select * from jsonb_array_elements(p_translations)
    loop
      select string_agg(quote_ident(c.column_name), ', ') into v_cols
        from information_schema.columns c
        where c.table_schema = 'public' and c.table_name = v_tr_table
          and t ? c.column_name::text and c.column_name not in ('id', 'item_id', 'locale');
      execute format(
        'insert into public.%1$I (item_id, locale, %2$s) select $2, $3, %2$s from jsonb_populate_record(null::public.%1$I, $1)
         on conflict (item_id, locale) do update set (%2$s) = (select %2$s from jsonb_populate_record(null::public.%1$I, $1))', v_tr_table, v_cols)
        using t, v_id, t->>'locale';
    end loop;
  end if;

  for l in
    select x.tbl, x.col, p_links->x.tbl as ids
    from (values
      ('destinations',   'destination_vehicles',   'vehicle_id'),
      ('blog_posts',     'blog_post_tags',         'tag_id'),
      ('blog_posts',     'blog_post_vehicles',     'vehicle_id'),
      ('blog_posts',     'blog_post_destinations', 'destination_id'),
      ('blog_posts',     'blog_post_related',      'post_id'),
      ('special_offers', 'special_offer_vehicles', 'vehicle_id')
    ) as x(collection, tbl, col)
    where x.collection = p_collection and p_links ? x.tbl
  loop
    execute format('delete from public.%I where item_id = $1', l.tbl) using v_id;
    execute format('insert into public.%I (item_id, %I) select $1, e::uuid from jsonb_array_elements_text($2) e on conflict do nothing', l.tbl, l.col)
      using v_id, l.ids;
  end loop;

  -- Sources are replaced as a list.
  if p_collection in ('blog_posts', 'destinations') and p_links ? 'sources' then
    v_tr_table := case p_collection when 'blog_posts' then 'blog_post_sources' else 'destination_sources' end;
    execute format('delete from public.%I where item_id = $1', v_tr_table) using v_id;
    execute format(
      'insert into public.%1$I (item_id, title, url, publisher, language, claim, published_on, verified_on, status, notes, is_public, display_order)
       select $1, r.title, r.url, coalesce(r.publisher, %2$L), coalesce(r.language, %2$L), coalesce(r.claim, %2$L), coalesce(r.published_on, %2$L), r.verified_on, coalesce(r.status, %3$L), coalesce(r.notes, %2$L), coalesce(r.is_public, false), e.ord
       from jsonb_array_elements($2) with ordinality as e(val, ord), jsonb_populate_record(null::public.%1$I, e.val) r', v_tr_table, '', 'verified')
      using v_id, p_links->'sources';
  end if;

  return v_id;
end;
$$;
revoke all on function public.save_content(text, uuid, jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.save_content(text, uuid, jsonb, jsonb, jsonb) to authenticated;

-- Reordering for the new collections (vehicles keep using reorder_items).
create or replace function public.reorder_content(p_collection text, p_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if p_collection not in ('content_categories','faqs','services','destinations','special_offers','reviews','gallery_items') then
    raise exception 'invalid collection';
  end if;
  execute format('update public.%I x set display_order = o.ord from unnest($1) with ordinality as o(id, ord) where x.id = o.id', p_collection)
    using p_ids;
end;
$$;
revoke all on function public.reorder_content(text, uuid[]) from public, anon;
grant execute on function public.reorder_content(text, uuid[]) to authenticated;

notify pgrst, 'reload schema';

-- =====================================================================
-- FUMES RENT A CAR: privacy-conscious website statistics
-- No cookie, IP address, name, phone number or message text is stored.
-- Unique visitors are counted with a hash whose salt is replaced and
-- deleted every day, so a visitor cannot be recognised on another day.
-- Safe to run more than once.
-- =====================================================================
create table if not exists public.analytics_events (
  id           bigint generated always as identity primary key,
  occurred_at  timestamptz not null default now(),
  event        text not null check (event in ('page_view','whatsapp_click')),
  path         text not null check (char_length(path) <= 300),
  locale       text not null check (locale in ('tr','ar','en')),
  content_type text check (content_type in ('vehicle','post','destination')),
  content_slug text check (char_length(content_slug) <= 160),
  referrer     text check (char_length(referrer) <= 120),
  country      text check (country ~ '^[A-Z]{2}$'),
  device       text not null check (device in ('mobile','tablet','desktop')),
  visitor      text not null check (char_length(visitor) = 32)
);
create index if not exists analytics_events_time_idx on public.analytics_events (occurred_at);
create index if not exists analytics_events_visitor_idx on public.analytics_events (visitor, occurred_at);

-- Today's salt. Not readable through the API by anyone.
create table if not exists public.analytics_salts (
  day  date primary key,
  salt text not null default encode(extensions.gen_random_bytes(32), 'hex')
);

alter table public.analytics_events enable row level security;
alter table public.analytics_salts enable row level security;
revoke all on public.analytics_events, public.analytics_salts from anon, authenticated;
grant select on public.analytics_events to authenticated;
drop policy if exists "analytics_events: admin read" on public.analytics_events;
create policy "analytics_events: admin read" on public.analytics_events
  for select to authenticated using ((select public.is_admin()));

-- The only way to add an event. It works only while the administrator has
-- switched statistics on, hashes the fingerprint and forgets it.
create or replace function public.track_event(
  p_event text, p_path text, p_locale text, p_content_type text, p_content_slug text,
  p_referrer text, p_country text, p_device text, p_fingerprint text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day date := (now() at time zone 'Europe/Istanbul')::date;
  v_salt text;
  v_visitor text;
begin
  if not coalesce((select (s.setting_value->>'enabled')::boolean from public.site_settings s where s.setting_key = 'analytics'), false) then
    return;
  end if;
  insert into public.analytics_salts (day) values (v_day) on conflict do nothing;
  delete from public.analytics_salts where day < v_day;
  -- Protects the database if someone sends events in bulk.
  if (select count(*) from public.analytics_events e where e.occurred_at > now() - interval '1 minute') >= 1200 then
    return;
  end if;
  select salt into v_salt from public.analytics_salts where day = v_day;
  v_visitor := left(encode(extensions.digest(v_salt || coalesce(left(p_fingerprint, 600), ''), 'sha256'), 'hex'), 32);

  -- One visitor cannot flood the statistics.
  if (select count(*) from public.analytics_events e where e.visitor = v_visitor and e.occurred_at > now() - interval '1 minute') >= 40 then
    return;
  end if;
  insert into public.analytics_events (event, path, locale, content_type, content_slug, referrer, country, device, visitor)
  values (p_event, left(p_path, 300), p_locale, p_content_type, left(p_content_slug, 160), left(p_referrer, 120), p_country, p_device, v_visitor);
end;
$$;
revoke all on function public.track_event(text, text, text, text, text, text, text, text, text) from public;
grant execute on function public.track_event(text, text, text, text, text, text, text, text, text) to anon, authenticated;

-- Totals for a range of days (Istanbul time), for administrators only.
create or replace function public.analytics_report(p_from date, p_to date)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v jsonb;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  with e as materialized (
    select *, (occurred_at at time zone 'Europe/Istanbul')::date as day
    from public.analytics_events
    where occurred_at >= (p_from::timestamp at time zone 'Europe/Istanbul')
      and occurred_at < ((p_to + 1)::timestamp at time zone 'Europe/Istanbul')
  ),
  top as (
    select event, content_type, content_slug, count(*) as n from e where content_slug is not null group by 1, 2, 3
  )
  select jsonb_build_object(
    'views',    (select count(*) from e where event = 'page_view'),
    'visitors', (select count(distinct visitor) from e),
    'whatsapp', (select count(*) from e where event = 'whatsapp_click'),
    'vehicleViews', (select count(*) from e where event = 'page_view' and content_type = 'vehicle'),
    'days', (select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'views', coalesce(x.views, 0), 'visitors', coalesce(x.visitors, 0), 'whatsapp', coalesce(x.wa, 0)) order by d), '[]')
             from generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') d
             left join (select day, count(*) filter (where event = 'page_view') views, count(distinct visitor) visitors, count(*) filter (where event = 'whatsapp_click') wa from e group by day) x on x.day = d::date),
    'vehicles',         (select coalesce(jsonb_agg(jsonb_build_object('key', content_slug, 'n', n) order by n desc), '[]') from (select * from top where event = 'page_view' and content_type = 'vehicle' order by n desc limit 10) q),
    'vehicleWhatsapp',  (select coalesce(jsonb_agg(jsonb_build_object('key', content_slug, 'n', n) order by n desc), '[]') from (select * from top where event = 'whatsapp_click' and content_type = 'vehicle' order by n desc limit 10) q),
    'posts',            (select coalesce(jsonb_agg(jsonb_build_object('key', content_slug, 'n', n) order by n desc), '[]') from (select * from top where event = 'page_view' and content_type = 'post' order by n desc limit 10) q),
    'destinations',     (select coalesce(jsonb_agg(jsonb_build_object('key', content_slug, 'n', n) order by n desc), '[]') from (select * from top where event = 'page_view' and content_type = 'destination' order by n desc limit 10) q),
    'locales',   (select coalesce(jsonb_agg(jsonb_build_object('key', locale, 'n', n) order by n desc), '[]') from (select locale, count(*) n from e where event = 'page_view' group by 1) q),
    'devices',   (select coalesce(jsonb_agg(jsonb_build_object('key', device, 'n', n) order by n desc), '[]') from (select device, count(distinct visitor) n from e group by 1) q),
    'countries', (select coalesce(jsonb_agg(jsonb_build_object('key', country, 'n', n) order by n desc), '[]') from (select coalesce(country, '') country, count(distinct visitor) n from e group by 1 order by n desc limit 10) q),
    'referrers', (select coalesce(jsonb_agg(jsonb_build_object('key', referrer, 'n', n) order by n desc), '[]') from (select coalesce(referrer, '') referrer, count(distinct visitor) n from e group by 1 order by n desc limit 10) q)
  ) into v;
  return v;
end;
$$;
revoke all on function public.analytics_report(date, date) from public, anon;
grant execute on function public.analytics_report(date, date) to authenticated;

notify pgrst, 'reload schema';

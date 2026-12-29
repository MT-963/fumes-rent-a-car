-- =====================================================================
-- FUMES RENT A CAR: reviews from the Google Business Profile
-- Once a day the database asks Google for the score and the reviews.
--   * The score, the number of reviews and their date go to the website
--     by themselves (setting "reviews").
--   * Every review with a text arrives unpublished. It shows on the site
--     after the administrator approves it, and again after its text or
--     stars change on Google.
--   * What Google no longer returns is removed. Nothing is kept for more
--     than 30 days without a refresh, as Google's API policy asks.
-- The Google keys are kept encrypted in Supabase Vault. Neither the
-- website nor the administrator can read them back.
-- Safe to run more than once.
-- =====================================================================
create extension if not exists http with schema extensions;
create extension if not exists pg_cron;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- One row: the connection and the result of the last update.
create table if not exists private.google_reviews (
  id             boolean primary key default true check (id),
  client_id      text,
  client_secret  uuid,                       -- vault.secrets
  refresh_token  uuid,                       -- vault.secrets
  location       text,                       -- "locations/123"
  location_title text,
  location_url   text,
  locations      jsonb not null default '[]',-- to choose from, when there are several
  last_run_at    timestamptz,
  last_ok_at     timestamptz,
  last_error     text,
  test_base      text                        -- tests only: a stand-in for Google
);
insert into private.google_reviews (id) values (true) on conflict do nothing;
revoke all on private.google_reviews from public, anon, authenticated;

-- Set for reviews that came through the API, empty for those written by hand.
alter table public.reviews add column if not exists synced_at timestamptz;

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------
-- Google may return its translation together with the customer's own words,
-- with these marks in English or in the language of the account.
create or replace function private.review_original(p_text text)
returns text language sql immutable set search_path = '' as $$
  select left(btrim(case
    when p_text ~ '\((Original|Orijinal)\)' then regexp_replace(p_text, '^.*?\((Original|Orijinal)\)', '')
    else regexp_replace(p_text, '\((Translated by Google|Google tarafından çevrildi)\).*$', '') end, E' \n\r\t'), 3000);
$$;

-- The site has three languages; the administrator can correct a wrong guess.
create or replace function private.review_locale(p_text text)
returns text language sql immutable set search_path = '' as $$
  select case
    when p_text ~ '[ء-ي]' then 'ar'
    when p_text ~ '[ğışĞİŞ]' or p_text ~* '\m(ve|bir|için|icin|çok|cok|araç|arac|araba|teşekkür|tesekkur|teşekkürler|tesekkurler|tavsiye|güzel|guzel|memnun|kaldık|kaldik)\M' then 'tr'
    else 'en' end;
$$;

create or replace function private.google_url(p_url text)
returns text language sql stable set search_path = '' as $$
  select coalesce((select g.test_base || '/' || substr(p_url, 9) from private.google_reviews g), p_url);
$$;

-- One request. Status 0 means that Google could not be reached.
create or replace function private.google_call(p_url text, p_token text default null, p_form text default null)
returns table (status integer, body jsonb)
language plpgsql set search_path = '' as $$
declare
  r extensions.http_response;
begin
  begin
    perform extensions.http_reset_curlopt();
    perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '10000');
    select * into r from extensions.http((
      case when p_form is null then 'GET' else 'POST' end,
      private.google_url(p_url),
      case when p_token is null then array[]::extensions.http_header[] else array[extensions.http_header('Authorization', 'Bearer ' || p_token)] end,
      case when p_form is null then null else 'application/x-www-form-urlencoded' end,
      p_form)::extensions.http_request);
    status := r.status;
    body := r.content::jsonb;
  exception when others then
    -- No connection, or an answer that is not JSON.
    status := coalesce(status, 0);
    body := null;
  end;
  return next;
end $$;

-- What went wrong, as a short code that the admin panel explains.
create or replace function private.google_error(p_status integer, p_body jsonb)
returns text language sql immutable set search_path = '' as $$
  select case
    when p_status = 0 or p_status >= 500 then 'network'
    when p_body->>'error' = 'invalid_grant' then 'reconnect'
    when p_body->>'error' in ('invalid_client', 'unauthorized_client') then 'credentials'
    when p_body->>'error' = 'redirect_uri_mismatch' then 'redirect'
    when p_status = 401 then 'reconnect'
    when p_status in (403, 429) then 'access'
    when p_status = 404 then 'location'
    else 'google' end;
$$;

create or replace function private.google_secret(p_id uuid)
returns text language sql stable set search_path = '' as $$
  select s.decrypted_secret from vault.decrypted_secrets s where s.id = p_id;
$$;

-- ---------------------------------------------------------------------
-- The update itself. Returns null, or the error code it also stores.
-- ---------------------------------------------------------------------
create or replace function private.google_reviews_fetch()
returns text
language plpgsql set search_path = '' as $$
declare
  c        private.google_reviews;
  r        record;
  v_token  text;
  v_all    jsonb := '[]';
  v_page   text := '';
  v_score  numeric;
  v_count  integer;
begin
  select * into c from private.google_reviews;
  if c.refresh_token is null then return 'not_connected'; end if;

  select * into r from private.google_call('https://oauth2.googleapis.com/token', null,
    'grant_type=refresh_token&client_id=' || extensions.urlencode(c.client_id)
    || '&client_secret=' || extensions.urlencode(private.google_secret(c.client_secret))
    || '&refresh_token=' || extensions.urlencode(private.google_secret(c.refresh_token)));
  v_token := r.body->>'access_token';
  if r.status <> 200 or v_token is null then return private.google_error(r.status, r.body); end if;

  -- Which listing: the one the site already links to, or the only one.
  if c.location is null then
    loop
      select * into r from private.google_call('https://mybusinessbusinessinformation.googleapis.com/v1/accounts/-/locations?pageSize=100&readMask=name,title,metadata'
        || case when v_page = '' then '' else '&pageToken=' || extensions.urlencode(v_page) end, v_token);
      if r.status <> 200 then return private.google_error(r.status, r.body); end if;
      v_all := v_all || coalesce(r.body->'locations', '[]');
      v_page := coalesce(r.body->>'nextPageToken', '');
      exit when v_page = '' or jsonb_array_length(v_all) >= 1000;
    end loop;
    update private.google_reviews g set locations = coalesce((
      select jsonb_agg(jsonb_build_object('name', l->>'name', 'title', l->>'title', 'url', l->'metadata'->>'mapsUri'))
      from jsonb_array_elements(v_all) l where l->>'name' ~ '^locations/[0-9]+$'), '[]')
    where g.id returning * into c;
    select l->>'name' as name, l->>'title' as title, l->>'url' as url into r
    from jsonb_array_elements(c.locations) l
    where jsonb_array_length(c.locations) = 1
       or substring(l->>'url' from 'cid=([0-9]+)') = (select substring(s.setting_value->>'url' from 'cid=([0-9]+)') from public.site_settings s where s.setting_key = 'reviews')
    limit 1;
    if r.name is null then return 'location'; end if;
    update private.google_reviews g set location = r.name, location_title = r.title, location_url = r.url where g.id returning * into c;
    v_all := '[]';
    v_page := '';
  end if;

  select * into r from private.google_call('https://businessprofilereviews.googleapis.com/v1alpha/' || c.location || '/reviewSummary', v_token);
  if r.status <> 200 then return private.google_error(r.status, r.body); end if;
  v_score := round((r.body->>'averageRating')::numeric, 1);
  v_count := (r.body->>'reviewCount')::integer;

  loop
    select * into r from private.google_call('https://businessprofilereviews.googleapis.com/v1alpha/' || c.location || '/reviews?pageSize=50'
      || case when v_page = '' then '' else '&pageToken=' || extensions.urlencode(v_page) end, v_token);
    if r.status <> 200 then return private.google_error(r.status, r.body); end if;
    v_all := v_all || coalesce(r.body->'reviews', '[]');
    v_page := coalesce(r.body->>'nextPageToken', '');
    exit when v_page = '';
    -- Never treat a list that was cut short as the full list.
    if jsonb_array_length(v_all) >= 5000 then return 'google'; end if;
  end loop;
  -- An empty answer for a listing that has reviews is a fault, not news.
  if jsonb_array_length(v_all) = 0 and coalesce(v_count, 0) > 0 then return 'google'; end if;

  if v_score between 1 and 5 and v_count > 0 then
    insert into public.site_settings as s (setting_key, setting_value, is_public)
    values ('reviews', jsonb_build_object('enabled', true, 'rating', v_score, 'count', v_count, 'url', coalesce(c.location_url, ''),
      'asOf', (now() at time zone 'Europe/Istanbul')::date), true)
    on conflict (setting_key) do update set setting_value = excluded.setting_value
      || (s.setting_value - 'rating' - 'count' - 'asOf');
  end if;

  insert into public.reviews as t (external_id, author_name, rating, body, review_date, source, source_url, locale, is_featured, synced_at)
  select distinct on (x.id) x.id, x.author, x.stars, x.body, x.day, 'google',
    (select nullif(s.setting_value->>'url', '') from public.site_settings s where s.setting_key = 'reviews'),
    private.review_locale(x.body), true, now()
  from (
    select left(v->>'reviewId', 200) as id,
      coalesce(nullif(left(btrim(v->'reviewer'->>'displayName'), 80), ''), 'Google') as author,
      case upper(v->>'starRating') when 'ONE' then 1 when 'TWO' then 2 when 'THREE' then 3 when 'FOUR' then 4 when 'FIVE' then 5
        else substring(v->>'starRating' from '^[1-5]')::smallint end as stars,
      private.review_original(v->>'comment') as body,
      (coalesce(v->>'updateTime', v->>'createTime')::timestamptz at time zone 'Europe/Istanbul')::date as day
    from jsonb_array_elements(v_all) v
  ) x
  where x.id <> '' and x.stars is not null and x.body <> '' and x.day is not null
  on conflict (external_id) do update set
    author_name = excluded.author_name, rating = excluded.rating, body = excluded.body, review_date = excluded.review_date, synced_at = excluded.synced_at,
    is_published = t.is_published and t.body = excluded.body and t.rating = excluded.rating;
  delete from public.reviews t where t.synced_at < now();
  return null;
end $$;

create or replace function private.google_reviews_run()
returns void
language plpgsql set search_path = '' as $$
declare
  v_error text;
begin
  if not pg_try_advisory_xact_lock(hashtext('google-reviews')) then return; end if;
  begin
    v_error := private.google_reviews_fetch();
  exception when others then
    -- An answer in a shape we do not know changes nothing on the site.
    raise warning 'google reviews: %', sqlerrm;
    v_error := 'google';
  end;
  if v_error is distinct from 'not_connected' then
    update private.google_reviews set last_run_at = now(), last_error = v_error, last_ok_at = case when v_error is null then now() else last_ok_at end where id;
  end if;
  -- Google's limit for keeping its content without a refresh.
  delete from public.reviews where synced_at < now() - interval '30 days';
end $$;

-- ---------------------------------------------------------------------
-- For the admin panel. Each one checks that the caller is an administrator.
-- Supabase refuses an API call whose UPDATE has no WHERE, hence "where id".
-- The longer time limit is needed because these wait for Google.
-- ---------------------------------------------------------------------
create or replace function private.require_admin()
returns void language plpgsql stable set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;

create or replace function public.google_reviews_status()
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_admin();
  return (select jsonb_build_object(
    'clientId', g.client_id, 'connected', g.refresh_token is not null,
    'location', g.location_title, 'locations', case when g.location is null then g.locations else '[]' end,
    'lastRunAt', g.last_run_at, 'lastOkAt', g.last_ok_at, 'error', g.last_error,
    'waiting', (select count(*) from public.reviews r where r.synced_at is not null and not r.is_published))
  from private.google_reviews g);
end $$;

create or replace function public.google_reviews_configure(p_client_id text, p_client_secret text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  c private.google_reviews;
begin
  perform private.require_admin();
  if p_client_id !~ '^[\w.-]{10,200}\.apps\.googleusercontent\.com$' or p_client_secret !~ '^\S{10,200}$' then
    raise exception 'invalid' using errcode = '23514';
  end if;
  select * into c from private.google_reviews for update;
  delete from vault.secrets s where s.id in (c.client_secret, c.refresh_token);
  update private.google_reviews set client_id = p_client_id, client_secret = vault.create_secret(p_client_secret),
    refresh_token = null, location = null, location_title = null, location_url = null, locations = '[]', last_error = null where id;
end $$;

create or replace function public.google_reviews_sync()
returns jsonb
language plpgsql security definer set search_path = '' set statement_timeout = '100s' as $$
begin
  perform private.require_admin();
  perform private.google_reviews_run();
  return public.google_reviews_status();
end $$;

-- The last step of signing in with Google: the one-time code becomes a key.
create or replace function public.google_reviews_connect(p_code text, p_redirect_uri text)
returns jsonb
language plpgsql security definer set search_path = '' set statement_timeout = '100s' as $$
declare
  c private.google_reviews;
  r record;
begin
  perform private.require_admin();
  select * into c from private.google_reviews for update;
  if c.client_secret is null then raise exception 'invalid' using errcode = '23514'; end if;
  select * into r from private.google_call('https://oauth2.googleapis.com/token', null,
    'grant_type=authorization_code&client_id=' || extensions.urlencode(c.client_id)
    || '&client_secret=' || extensions.urlencode(private.google_secret(c.client_secret))
    || '&code=' || extensions.urlencode(p_code) || '&redirect_uri=' || extensions.urlencode(p_redirect_uri));
  if r.status <> 200 or r.body->>'refresh_token' is null or strpos(coalesce(r.body->>'scope', ''), 'business.manage') = 0 then
    update private.google_reviews set last_run_at = now(), last_error = case when r.status = 200 then 'scope' else private.google_error(r.status, r.body) end where id;
    return public.google_reviews_status();
  end if;
  delete from vault.secrets s where s.id = c.refresh_token;
  update private.google_reviews set refresh_token = vault.create_secret(r.body->>'refresh_token'),
    location = null, location_title = null, location_url = null, locations = '[]' where id;
  perform private.google_reviews_run();
  return public.google_reviews_status();
end $$;

create or replace function public.google_reviews_choose(p_location text)
returns jsonb
language plpgsql security definer set search_path = '' set statement_timeout = '100s' as $$
begin
  perform private.require_admin();
  update private.google_reviews g set location = l->>'name', location_title = l->>'title', location_url = l->>'url'
  from jsonb_array_elements((select x.locations from private.google_reviews x)) l where l->>'name' = p_location;
  if not found then raise exception 'invalid' using errcode = '23514'; end if;
  perform private.google_reviews_run();
  return public.google_reviews_status();
end $$;

create or replace function public.google_reviews_disconnect()
returns void
language plpgsql security definer set search_path = '' as $$
declare
  c private.google_reviews;
begin
  perform private.require_admin();
  select * into c from private.google_reviews for update;
  if c.refresh_token is null then return; end if;
  perform private.google_call('https://oauth2.googleapis.com/revoke', null, 'token=' || extensions.urlencode(private.google_secret(c.refresh_token)));
  delete from vault.secrets s where s.id = c.refresh_token;
  update private.google_reviews set refresh_token = null, location = null, location_title = null, location_url = null, locations = '[]', last_error = null where id;
end $$;

do $$
declare
  f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'private' or (n.nspname = 'public' and p.proname like 'google\_reviews\_%')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    if f::text !~ '^private\.' then execute format('grant execute on function %s to authenticated', f); end if;
  end loop;
end $$;

-- Every night at 03:10 Turkish time (00:10 UTC).
select cron.schedule('google-reviews', '10 0 * * *', 'select private.google_reviews_run()');

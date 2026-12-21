-- =====================================================================
-- FUMES RENT A CAR — explicit table privileges for the Data API roles.
-- Newer Supabase projects no longer grant anon/authenticated access to
-- new tables in "public" automatically. RLS policies (security
-- migration) still decide WHICH rows each role can see or change; these
-- grants only allow the roles to reach the tables at all.
-- =====================================================================

-- Visitors (anon): read-only. RLS limits them to published data.
grant usage on schema public to anon, authenticated;
grant select on public.vehicles, public.vehicle_translations, public.vehicle_images,
  public.site_settings, public.page_translations to anon;

-- Signed-in users: RLS allows writes only for rows in admin_users.
grant select, insert, update, delete on public.vehicles, public.vehicle_translations,
  public.vehicle_images, public.site_settings, public.page_translations to authenticated;

-- admin_users: a signed-in user may only read their own row (RLS).
-- No one gets write access through the API.
revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

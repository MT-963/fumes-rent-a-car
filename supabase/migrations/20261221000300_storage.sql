-- =====================================================================
-- FUMES RENT A CAR — Storage buckets & policies
-- vehicle-images : vehicle photographs  (public read, admin write)
-- site-assets    : logo / hero / OG image (public read, admin write)
-- Public buckets serve files by URL; there is NO public listing policy.
-- SVG is intentionally not allowed (script injection risk).
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('vehicle-images', 'vehicle-images', true, 5242880,
     array['image/jpeg','image/png','image/webp','image/avif']),
  ('site-assets', 'site-assets', true, 5242880,
     array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set
  public             = excluded.public,
  file_size_limit    = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "fumes storage: admin read"
  on storage.objects for select
  to authenticated
  using (bucket_id in ('vehicle-images','site-assets') and (select public.is_admin()));

create policy "fumes storage: admin upload"
  on storage.objects for insert
  to authenticated
  with check (bucket_id in ('vehicle-images','site-assets') and (select public.is_admin()));

create policy "fumes storage: admin update"
  on storage.objects for update
  to authenticated
  using (bucket_id in ('vehicle-images','site-assets') and (select public.is_admin()))
  with check (bucket_id in ('vehicle-images','site-assets') and (select public.is_admin()));

create policy "fumes storage: admin delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id in ('vehicle-images','site-assets') and (select public.is_admin()));

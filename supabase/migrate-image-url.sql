-- Uruchom ten plik w Supabase SQL Editor, jeśli tabela jobs już istnieje.
-- Dodaje kolumnę image_url oraz publiczny bucket job-images z odczytem i uploadem.

alter table public.jobs add column if not exists image_url text;

insert into storage.buckets (id, name, public)
values ('job-images', 'job-images', true)
on conflict (id) do update
set public = true;

drop policy if exists "Public can read job images" on storage.objects;
create policy "Public can read job images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'job-images');

drop policy if exists "Public can upload job images" on storage.objects;
create policy "Public can upload job images"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'job-images');

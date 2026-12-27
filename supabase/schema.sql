-- Lokalne Prace — schemat tabeli jobs dla Supabase
-- Uruchom cały plik w: Supabase → SQL Editor → New query → Run
-- Dla istniejącej bazy użyj też supabase/migrate-listing-management.sql

create extension if not exists "pgcrypto";

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  location text not null,
  commune text,
  price text not null,
  contact text not null,
  image_url text,
  listing_type text not null default 'Oferuję pomoc',
  manage_token_hash text,
  refreshed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  active boolean not null default true,
  constraint jobs_title_length check (char_length(title) between 3 and 80),
  constraint jobs_description_length check (char_length(description) between 10 and 2000),
  constraint jobs_category_allowed check (category in ('Ogród', 'Sprzątanie', 'Naprawy', 'Kosmetyka', 'Zwierzęta', 'Opieka', 'Transport', 'Korepetycje', 'Inne')),
  constraint jobs_location_length check (char_length(location) between 2 and 80),
  constraint jobs_commune_allowed check (
    commune is null
    or commune in ('Gmina Wolsztyn', 'Gmina Siedlec', 'Gmina Przemęt', 'Poza powiatem')
  ),
  constraint jobs_price_length check (char_length(price) between 1 and 40),
  constraint jobs_contact_length check (char_length(contact) between 3 and 80),
  constraint jobs_listing_type_allowed check (listing_type in ('Szukam pomocy', 'Oferuję pomoc')),
  constraint jobs_manage_token_hash_format check (
    manage_token_hash is null
    or manage_token_hash ~ '^[0-9a-f]{64}$'
  )
);

-- Jeśli tabela jobs już istnieje, dopisz brakujące kolumny i zaktualizuj kategorie.
alter table public.jobs add column if not exists image_url text;
alter table public.jobs add column if not exists commune text;
alter table public.jobs add column if not exists listing_type text;
alter table public.jobs add column if not exists manage_token_hash text;
alter table public.jobs add column if not exists refreshed_at timestamptz;

update public.jobs
set listing_type = 'Oferuję pomoc'
where listing_type is null;

update public.jobs
set refreshed_at = created_at
where refreshed_at is null;

alter table public.jobs alter column listing_type set default 'Oferuję pomoc';
alter table public.jobs alter column listing_type set not null;
alter table public.jobs alter column refreshed_at set default now();
alter table public.jobs alter column refreshed_at set not null;

alter table public.jobs drop constraint if exists jobs_category_allowed;
alter table public.jobs
  add constraint jobs_category_allowed
  check (category in ('Ogród', 'Sprzątanie', 'Naprawy', 'Kosmetyka', 'Zwierzęta', 'Opieka', 'Transport', 'Korepetycje', 'Inne'));

alter table public.jobs drop constraint if exists jobs_commune_allowed;
alter table public.jobs
  add constraint jobs_commune_allowed
  check (
    commune is null
    or commune in ('Gmina Wolsztyn', 'Gmina Siedlec', 'Gmina Przemęt', 'Poza powiatem')
  );

alter table public.jobs drop constraint if exists jobs_listing_type_allowed;
alter table public.jobs
  add constraint jobs_listing_type_allowed
  check (listing_type in ('Szukam pomocy', 'Oferuję pomoc'));

alter table public.jobs drop constraint if exists jobs_manage_token_hash_format;
alter table public.jobs
  add constraint jobs_manage_token_hash_format
  check (
    manage_token_hash is null
    or manage_token_hash ~ '^[0-9a-f]{64}$'
  );

create unique index if not exists jobs_manage_token_hash_uidx
  on public.jobs (manage_token_hash)
  where manage_token_hash is not null;

create index if not exists jobs_active_created_at_idx
  on public.jobs (active, created_at desc);

create index if not exists jobs_active_refreshed_at_idx
  on public.jobs (active, refreshed_at desc);

create index if not exists jobs_category_idx
  on public.jobs (category);

create index if not exists jobs_commune_idx
  on public.jobs (commune);

create index if not exists jobs_listing_type_idx
  on public.jobs (listing_type);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.jobs (id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now(),
  constraint reports_reason_length check (char_length(reason) between 5 and 500)
);

create index if not exists reports_listing_id_idx
  on public.reports (listing_id);

create index if not exists reports_created_at_idx
  on public.reports (created_at desc);

alter table public.jobs enable row level security;
alter table public.reports enable row level security;

drop policy if exists "Public can read active jobs" on public.jobs;
create policy "Public can read active jobs"
  on public.jobs
  for select
  to anon, authenticated
  using (
    active = true
    and refreshed_at > (now() - interval '14 days')
  );

drop policy if exists "Public can insert jobs" on public.jobs;
create policy "Public can insert jobs"
  on public.jobs
  for insert
  to anon, authenticated
  with check (
    active = true
    and category in ('Ogród', 'Sprzątanie', 'Naprawy', 'Kosmetyka', 'Zwierzęta', 'Opieka', 'Transport', 'Korepetycje', 'Inne')
    and commune in ('Gmina Wolsztyn', 'Gmina Siedlec', 'Gmina Przemęt', 'Poza powiatem')
    and listing_type in ('Szukam pomocy', 'Oferuję pomoc')
    and manage_token_hash ~ '^[0-9a-f]{64}$'
  );

-- Brak publicznych polityk UPDATE i DELETE na jobs.
-- Autor zarządza ogłoszeniem przez funkcje security definer poniżej.

drop policy if exists "Public can insert reports" on public.reports;
create policy "Public can insert reports"
  on public.reports
  for insert
  to anon, authenticated
  with check (
    char_length(reason) between 5 and 500
    and exists (
      select 1
      from public.jobs
      where jobs.id = listing_id
        and jobs.active = true
        and jobs.refreshed_at > (now() - interval '14 days')
    )
  );

-- Brak publicznej polityki SELECT na reports.

grant usage on schema public to anon, authenticated;
grant insert on table public.jobs to anon, authenticated;
grant insert on table public.reports to anon, authenticated;

revoke all on table public.jobs from anon, authenticated;
grant insert on table public.jobs to anon, authenticated;
grant select (
  id,
  title,
  description,
  category,
  location,
  commune,
  price,
  contact,
  image_url,
  listing_type,
  refreshed_at,
  created_at,
  active
) on table public.jobs to anon, authenticated;

revoke all on table public.reports from anon, authenticated;
grant insert on table public.reports to anon, authenticated;

create or replace function public.hash_manage_token(p_token text)
returns text
language sql
immutable
set search_path = public, extensions
as $$
  select encode(digest(convert_to(p_token, 'utf8'), 'sha256'), 'hex');
$$;

create or replace function public.get_managed_job(p_token text)
returns table (
  id uuid,
  title text,
  description text,
  category text,
  location text,
  commune text,
  price text,
  contact text,
  image_url text,
  listing_type text,
  refreshed_at timestamptz,
  created_at timestamptz,
  active boolean
)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_token is null or char_length(p_token) < 20 or char_length(p_token) > 128 then
    return;
  end if;

  return query
  select
    jobs.id,
    jobs.title,
    jobs.description,
    jobs.category,
    jobs.location,
    jobs.commune,
    jobs.price,
    jobs.contact,
    jobs.image_url,
    jobs.listing_type,
    jobs.refreshed_at,
    jobs.created_at,
    jobs.active
  from public.jobs
  where jobs.manage_token_hash = public.hash_manage_token(p_token);
end;
$$;

create or replace function public.finish_managed_job(p_token text)
returns table (
  id uuid,
  image_url text
)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_token is null or char_length(p_token) < 20 or char_length(p_token) > 128 then
    return;
  end if;

  return query
  update public.jobs
  set active = false
  where jobs.manage_token_hash = public.hash_manage_token(p_token)
    and jobs.active = true
  returning jobs.id, jobs.image_url;
end;
$$;

create or replace function public.refresh_managed_job(p_token text)
returns table (
  id uuid,
  refreshed_at timestamptz
)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_token is null or char_length(p_token) < 20 or char_length(p_token) > 128 then
    return;
  end if;

  return query
  update public.jobs
  set refreshed_at = now()
  where jobs.manage_token_hash = public.hash_manage_token(p_token)
    and jobs.active = true
  returning jobs.id, jobs.refreshed_at;
end;
$$;

revoke all on function public.hash_manage_token(text) from public, anon, authenticated;
grant execute on function public.get_managed_job(text) to anon, authenticated;
grant execute on function public.finish_managed_job(text) to anon, authenticated;
grant execute on function public.refresh_managed_job(text) to anon, authenticated;

-- Publiczny bucket na zdjęcia ogłoszeń.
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

-- Opcjonalne dane przykładowe. Odkomentuj i uruchom, jeśli chcesz zobaczyć karty na stronie głównej.
-- insert into public.jobs (title, description, category, location, commune, price, contact, listing_type, active)
-- values
--   (
--     'Przycinanie żywopłotu',
--     'Przytnę żywopłot przy domu jednorodzinnym. Mam własne nożyce i wywiozę gałęzie.',
--     'Ogród',
--     'Wolsztyn',
--     'Gmina Wolsztyn',
--     '150 zł',
--     '500 123 456',
--     'Oferuję pomoc',
--     true
--   ),
--   (
--     'Sprzątanie mieszkania po remoncie',
--     'Posprzątam mieszkanie 50 m² po remoncie: kurz, okna i podłogi. Termin w weekend.',
--     'Sprzątanie',
--     'Tuchorza',
--     'Gmina Siedlec',
--     'do uzgodnienia',
--     'kontakt@example.com',
--     'Oferuję pomoc',
--     true
--   ),
--   (
--     'Wymiana kranu w kuchni',
--     'Wymienię cieknący kran. Części po stronie zlecającego, dojazd w godzinach popołudniowych.',
--     'Naprawy',
--     'Przemęt',
--     'Gmina Przemęt',
--     '80 zł',
--     '+48 600 700 800',
--     'Oferuję pomoc',
--     true
--   ),
--   (
--     'Pomoc przy przeprowadzce',
--     'Pomogę znieść kartony i meble z 2. piętra. Potrzebne dwie osoby, najlepiej w sobotę rano.',
--     'Inne',
--     'Kębłowo',
--     'Gmina Wolsztyn',
--     '40 zł/h',
--     'wiadomość SMS na 501 222 333',
--     'Szukam pomocy',
--     true
--   );

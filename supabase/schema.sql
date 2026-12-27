-- Lokalne Prace — schemat tabeli jobs dla Supabase
-- Uruchom cały plik w: Supabase → SQL Editor → New query → Run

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
  constraint jobs_contact_length check (char_length(contact) between 3 and 80)
);

-- Jeśli tabela jobs już istnieje, dopisz brakujące kolumny i zaktualizuj kategorie.
alter table public.jobs add column if not exists image_url text;
alter table public.jobs add column if not exists commune text;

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

create index if not exists jobs_active_created_at_idx
  on public.jobs (active, created_at desc);

create index if not exists jobs_category_idx
  on public.jobs (category);

create index if not exists jobs_commune_idx
  on public.jobs (commune);

alter table public.jobs enable row level security;

drop policy if exists "Public can read active jobs" on public.jobs;
create policy "Public can read active jobs"
  on public.jobs
  for select
  to anon, authenticated
  using (active = true);

drop policy if exists "Public can insert jobs" on public.jobs;
create policy "Public can insert jobs"
  on public.jobs
  for insert
  to anon, authenticated
  with check (
    active = true
    and category in ('Ogród', 'Sprzątanie', 'Naprawy', 'Kosmetyka', 'Zwierzęta', 'Opieka', 'Transport', 'Korepetycje', 'Inne')
    and commune in ('Gmina Wolsztyn', 'Gmina Siedlec', 'Gmina Przemęt', 'Poza powiatem')
  );

-- Brak publicznych polityk UPDATE i DELETE — ogłoszeń nie da się zmieniać ani kasować z aplikacji.

grant usage on schema public to anon, authenticated;
grant select, insert on table public.jobs to anon, authenticated;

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
-- insert into public.jobs (title, description, category, location, commune, price, contact, active)
-- values
--   (
--     'Przycinanie żywopłotu',
--     'Przytnę żywopłot przy domu jednorodzinnym. Mam własne nożyce i wywiozę gałęzie.',
--     'Ogród',
--     'Wolsztyn',
--     'Gmina Wolsztyn',
--     '150 zł',
--     '500 123 456',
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
--     true
--   );

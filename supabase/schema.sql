-- Lokalne Prace — schemat tabeli jobs dla Supabase
-- Uruchom cały plik w: Supabase → SQL Editor → New query → Run

create extension if not exists "pgcrypto";

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  location text not null,
  price text not null,
  contact text not null,
  created_at timestamptz not null default now(),
  active boolean not null default true,
  constraint jobs_title_length check (char_length(title) between 3 and 80),
  constraint jobs_description_length check (char_length(description) between 10 and 2000),
  constraint jobs_category_allowed check (category in ('Ogród', 'Sprzątanie', 'Naprawy', 'Inne')),
  constraint jobs_location_length check (char_length(location) between 2 and 80),
  constraint jobs_price_length check (char_length(price) between 1 and 40),
  constraint jobs_contact_length check (char_length(contact) between 3 and 80)
);

create index if not exists jobs_active_created_at_idx
  on public.jobs (active, created_at desc);

create index if not exists jobs_category_idx
  on public.jobs (category);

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
    and category in ('Ogród', 'Sprzątanie', 'Naprawy', 'Inne')
  );

-- Brak publicznych polityk UPDATE i DELETE — ogłoszeń nie da się zmieniać ani kasować z aplikacji.

grant usage on schema public to anon, authenticated;
grant select, insert on table public.jobs to anon, authenticated;

-- Opcjonalne dane przykładowe. Odkomentuj i uruchom, jeśli chcesz zobaczyć karty na stronie głównej.
-- insert into public.jobs (title, description, category, location, price, contact, active)
-- values
--   (
--     'Przycinanie żywopłotu',
--     'Przytnę żywopłot przy domu jednorodzinnym. Mam własne nożyce i wywiozę gałęzie.',
--     'Ogród',
--     'Kraków, Podgórze',
--     '150 zł',
--     '500 123 456',
--     true
--   ),
--   (
--     'Sprzątanie mieszkania po remoncie',
--     'Posprzątam mieszkanie 50 m² po remoncie: kurz, okna i podłogi. Termin w weekend.',
--     'Sprzątanie',
--     'Warszawa, Mokotów',
--     'do uzgodnienia',
--     'kontakt@example.com',
--     true
--   ),
--   (
--     'Wymiana kranu w kuchni',
--     'Wymienię cieknący kran. Części po stronie zlecającego, dojazd w godzinach popołudniowych.',
--     'Naprawy',
--     'Gdańsk, Wrzeszcz',
--     '80 zł',
--     '+48 600 700 800',
--     true
--   ),
--   (
--     'Pomoc przy przeprowadzce',
--     'Pomogę znieść kartony i meble z 2. piętra. Potrzebne dwie osoby, najlepiej w sobotę rano.',
--     'Inne',
--     'Wrocław, Krzyki',
--     '40 zł/h',
--     'wiadomość SMS na 501 222 333',
--     true
--   );

-- Uruchom ten plik w Supabase SQL Editor, jeśli tabela jobs już istnieje.
-- Dodaje kolumnę commune i aktualizuje dozwolone kategorie.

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

create index if not exists jobs_commune_idx
  on public.jobs (commune);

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

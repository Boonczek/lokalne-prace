-- Uruchom ten plik w Supabase SQL Editor, jeśli tabela jobs już istnieje.
-- Dodaje typ ogłoszenia, hash tokenu zarządzania, refreshed_at, tabelę reports,
-- funkcje zarządzania bez logowania oraz zaostrza publiczny odczyt.

create extension if not exists "pgcrypto";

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

create index if not exists jobs_active_refreshed_at_idx
  on public.jobs (active, refreshed_at desc);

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

grant usage on schema public to anon, authenticated;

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

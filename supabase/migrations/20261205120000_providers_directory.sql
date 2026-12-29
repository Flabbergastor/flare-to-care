-- Flare to Care: Care & Wellness Provider Directory
-- Run in Supabase SQL editor or via `supabase db push`

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- providers (publicly readable directory + community-submitted providers)
-- -----------------------------------------------------------------------------
create table if not exists public.providers (
  id text primary key default ('prov_' || replace(gen_random_uuid()::text, '-', '')),
  name text not null,
  credentials text not null default '',
  category text not null check (category in ('physicians', 'ayurveda', 'integrative', 'nutrition', 'mental-health', 'rehab')),
  care_approach text not null default 'conventional',
  modalities text[] not null default array[]::text[],
  specialty text not null,
  clinic_name text not null,
  neighborhood text not null default '',
  address text not null,
  city text not null,
  state text not null,
  zip text not null,
  latitude double precision not null,
  longitude double precision not null,
  phone text not null,
  email text not null,
  website text,
  booking_url text,
  care_formats text[] not null default array['in-person'],
  telehealth_states text[] not null default array[]::text[],
  accepting_new_patients boolean not null default true,
  next_available_days integer not null default 7,
  next_available_label text not null default 'Next week',
  insurance_accepted text[] not null default array[]::text[],
  sliding_scale boolean not null default false,
  conditions_treated text[] not null default array[]::text[],
  bio text not null default '',
  languages text[] not null default array['English'],
  verified boolean not null default false,
  is_community_submitted boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists providers_category_idx on public.providers (category);
create index if not exists providers_state_idx on public.providers (state);
create index if not exists providers_lat_lng_idx on public.providers (latitude, longitude);

alter table public.providers enable row level security;

create policy "providers_public_read"
  on public.providers for select
  to anon, authenticated
  using (true);

create policy "providers_community_insert"
  on public.providers for insert
  to anon, authenticated
  with check (is_community_submitted = true);

-- -----------------------------------------------------------------------------
-- saved_providers (optional authenticated Care Team sync)
-- -----------------------------------------------------------------------------
create table if not exists public.saved_providers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  provider_id text not null references public.providers (id) on delete cascade,
  saved_at timestamptz not null default now(),
  unique (user_id, provider_id)
);

create index if not exists saved_providers_user_idx
  on public.saved_providers (user_id, saved_at desc);

alter table public.saved_providers enable row level security;

create policy "saved_providers_select_own"
  on public.saved_providers for select
  to authenticated
  using (user_id = auth.uid());

create policy "saved_providers_insert_own"
  on public.saved_providers for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "saved_providers_delete_own"
  on public.saved_providers for delete
  to authenticated
  using (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- provider_reports (outdated phone/address/status flags from community)
-- -----------------------------------------------------------------------------
create table if not exists public.provider_reports (
  id text primary key default ('rep_' || replace(gen_random_uuid()::text, '-', '')),
  provider_id text not null,
  provider_name text not null,
  npi text,
  reason text not null check (reason in ('wrong-phone', 'wrong-address', 'closed', 'wrong-specialty', 'other')),
  corrected_info text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists provider_reports_provider_idx
  on public.provider_reports (provider_id, created_at desc);

alter table public.provider_reports enable row level security;

create policy "provider_reports_public_insert"
  on public.provider_reports for insert
  to anon, authenticated
  with check (true);

-- Remissio: profiles, restroom submissions, cloud bookmarks
-- Run in Supabase SQL editor or via `supabase db push` after linking project.

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- profiles (one row per auth user)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

-- Optional: authenticated users insert own row if trigger misses (normally trigger handles signup)
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid());

-- -----------------------------------------------------------------------------
-- restroom_submissions (in-app Refuge-style form; operator syncs to Refuge later)
-- -----------------------------------------------------------------------------
create table if not exists public.restroom_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  name text not null,
  street text not null,
  city text not null,
  state text not null,
  country text not null default 'United States',
  latitude double precision,
  longitude double precision,
  accessible boolean not null default false,
  unisex boolean not null default false,
  changing_table boolean not null default false,
  directions text,
  comment text
);

create index if not exists restroom_submissions_user_id_created_at_idx
  on public.restroom_submissions (user_id, created_at desc);

alter table public.restroom_submissions enable row level security;

create policy "restroom_submissions_select_own"
  on public.restroom_submissions for select
  to authenticated
  using (user_id = auth.uid());

create policy "restroom_submissions_insert_own"
  on public.restroom_submissions for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "restroom_submissions_update_own"
  on public.restroom_submissions for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "restroom_submissions_delete_own"
  on public.restroom_submissions for delete
  to authenticated
  using (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- saved_restrooms (Refuge restroom bookmarks keyed by Refuge listing id)
-- -----------------------------------------------------------------------------
create table if not exists public.saved_restrooms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  refuge_restroom_id bigint not null,
  snapshot jsonb not null,
  saved_at timestamptz not null default now(),
  unique (user_id, refuge_restroom_id)
);

create index if not exists saved_restrooms_user_saved_at_idx
  on public.saved_restrooms (user_id, saved_at desc);

alter table public.saved_restrooms enable row level security;

create policy "saved_restrooms_select_own"
  on public.saved_restrooms for select
  to authenticated
  using (user_id = auth.uid());

create policy "saved_restrooms_insert_own"
  on public.saved_restrooms for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "saved_restrooms_update_own"
  on public.saved_restrooms for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "saved_restrooms_delete_own"
  on public.saved_restrooms for delete
  to authenticated
  using (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- Auto-create profile on signup
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

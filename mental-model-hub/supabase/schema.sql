-- ============================================================
-- Mental Model Hub — Supabase Schema
-- Run this in: https://supabase.com/dashboard/project/sylxklvfomsjielbruhs/sql
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES — one row per user (auto-created on signup)
-- ============================================================
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  created_at  timestamptz default now()
);

-- Auto-create profile when a user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- READ PROGRESS — which models a user has read
-- ============================================================
create table if not exists public.user_progress (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  model_id   text not null,
  read_at    timestamptz default now(),
  unique(user_id, model_id)
);

-- ============================================================
-- FAVORITES — saved models per user
-- ============================================================
create table if not exists public.user_favorites (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  model_id   text not null,
  saved_at   timestamptz default now(),
  unique(user_id, model_id)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- Users can only see and modify their own rows
-- ============================================================
alter table public.profiles       enable row level security;
alter table public.user_progress  enable row level security;
alter table public.user_favorites enable row level security;

-- Profiles
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Progress
create policy "Users can view own progress"
  on public.user_progress for select using (auth.uid() = user_id);
create policy "Users can insert own progress"
  on public.user_progress for insert with check (auth.uid() = user_id);
create policy "Users can delete own progress"
  on public.user_progress for delete using (auth.uid() = user_id);

-- Favorites
create policy "Users can view own favorites"
  on public.user_favorites for select using (auth.uid() = user_id);
create policy "Users can insert own favorites"
  on public.user_favorites for insert with check (auth.uid() = user_id);
create policy "Users can delete own favorites"
  on public.user_favorites for delete using (auth.uid() = user_id);

-- ============================================================
-- INDEXES for fast lookups
-- ============================================================
create index if not exists idx_progress_user  on public.user_progress(user_id);
create index if not exists idx_progress_model on public.user_progress(model_id);
create index if not exists idx_favs_user      on public.user_favorites(user_id);
create index if not exists idx_favs_model     on public.user_favorites(model_id);

-- Done!
select 'Schema created successfully' as status;

-- Profiles: extend auth.users (one row per user)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Dreams: user-owned dream entries
create table if not exists public.dreams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  content text not null default '',
  dream_date date not null default current_date,
  mood text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists dreams_user_id_idx on public.dreams (user_id);
create index if not exists dreams_dream_date_idx on public.dreams (dream_date desc);
create index if not exists dreams_user_date_idx on public.dreams (user_id, dream_date desc);

-- RLS: profiles
alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- RLS: dreams
alter table public.dreams enable row level security;

create policy "Users can view own dreams"
  on public.dreams for select
  using (auth.uid() = user_id);

create policy "Users can insert own dreams"
  on public.dreams for insert
  with check (auth.uid() = user_id);

create policy "Users can update own dreams"
  on public.dreams for update
  using (auth.uid() = user_id);

create policy "Users can delete own dreams"
  on public.dreams for delete
  using (auth.uid() = user_id);

-- Trigger: create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', new.email));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger: updated_at for profiles
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists dreams_updated_at on public.dreams;
create trigger dreams_updated_at
  before update on public.dreams
  for each row execute function public.set_updated_at();

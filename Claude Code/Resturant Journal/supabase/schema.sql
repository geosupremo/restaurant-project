-- ============================================================
-- Restaurant Journal — Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New query
-- ============================================================

-- Profiles (auto-created when a user signs up)
create table if not exists profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url   text,
  created_at   timestamptz default now()
);

-- Auto-create a profile row whenever a new user signs up
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Core dining log entries
create table if not exists entries (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references profiles(id) on delete cascade,
  restaurant_name text not null,
  city            text,
  latitude        double precision,
  longitude       double precision,
  cuisine         text[] default '{}',
  price_range     smallint check (price_range between 1 and 4),
  visit_date      date not null,
  rating          smallint check (rating between 1 and 5),
  mood            text,
  occasion        text,
  companions      text[] default '{}',
  quick_note      text check (char_length(quick_note) <= 280),
  full_notes      text,
  is_draft        boolean default true,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- Auto-update updated_at on entry changes
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists entries_updated_at on entries;
create trigger entries_updated_at
  before update on entries
  for each row execute procedure update_updated_at();

-- Dishes ordered during a visit
create table if not exists dishes (
  id        uuid primary key default gen_random_uuid(),
  entry_id  uuid not null references entries(id) on delete cascade,
  name      text not null,
  rating    smallint check (rating between 1 and 5),
  notes     text
);

-- Photos (stored in Supabase Storage bucket 'entry-photos')
create table if not exists entry_photos (
  id           uuid primary key default gen_random_uuid(),
  entry_id     uuid not null references entries(id) on delete cascade,
  storage_path text not null,
  caption      text,
  sort_order   smallint default 0,
  created_at   timestamptz default now()
);

-- User-defined tags
create table if not exists tags (
  id      uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  label   text not null,
  unique(user_id, label)
);

-- Entry ↔ Tag junction
create table if not exists entry_tags (
  entry_id uuid references entries(id) on delete cascade,
  tag_id   uuid references tags(id) on delete cascade,
  primary key (entry_id, tag_id)
);

-- ============================================================
-- Row Level Security — users can only see their own data
-- ============================================================

alter table profiles    enable row level security;
alter table entries     enable row level security;
alter table dishes      enable row level security;
alter table entry_photos enable row level security;
alter table tags        enable row level security;
alter table entry_tags  enable row level security;

-- Profiles
create policy "profiles: owner access" on profiles
  for all using (auth.uid() = id);

-- Entries
create policy "entries: owner access" on entries
  for all using (auth.uid() = user_id);

-- Dishes (inherit via entry)
create policy "dishes: owner access" on dishes
  for all using (
    exists (select 1 from entries where entries.id = dishes.entry_id and entries.user_id = auth.uid())
  );

-- Photos (inherit via entry)
create policy "entry_photos: owner access" on entry_photos
  for all using (
    exists (select 1 from entries where entries.id = entry_photos.entry_id and entries.user_id = auth.uid())
  );

-- Tags
create policy "tags: owner access" on tags
  for all using (auth.uid() = user_id);

-- Entry tags (inherit via entry)
create policy "entry_tags: owner access" on entry_tags
  for all using (
    exists (select 1 from entries where entries.id = entry_tags.entry_id and entries.user_id = auth.uid())
  );

-- ============================================================
-- Storage bucket for photos
-- Create this manually in Supabase Dashboard:
--   Storage → New bucket → Name: "entry-photos" → Private
-- Then add this policy in Storage → entry-photos → Policies:
--   Authenticated users can read/write their own folder (user_id prefix)
-- ============================================================

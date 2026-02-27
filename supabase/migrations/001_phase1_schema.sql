-- Quest Log v2.0 Phase 1 Schema
-- Run as a single migration against Supabase Postgres

-- ══════════════════════════════════════════
--  EXTENSIONS
-- ══════════════════════════════════════════
create extension if not exists "uuid-ossp";

-- ══════════════════════════════════════════
--  TABLES (dependency order)
-- ══════════════════════════════════════════

-- users: single row for now, multi-user-ready
create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  email text unique,
  display_name text not null default 'Adventurer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- categories: replaces hardcoded PACKS
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  slug text not null,
  name text not null,
  color text not null,
  keywords text[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, slug)
);

-- habits: replaces localStorage dmb-habits
create table if not exists habits (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  name text not null,
  xp int not null default 10,
  schedule text not null default 'both',
  is_keystone boolean not null default false,
  is_mvd boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  source text not null default 'manual',
  notion_id text,
  notion_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- day_logs: replaces localStorage dmb-dayLogs
create table if not exists day_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  log_date date not null,
  template text not null default 'workday',
  energy_level text,
  xp_earned int not null default 0,
  xp_possible int not null default 0,
  keystone_bonus boolean not null default false,
  mvd_complete boolean not null default false,
  notes text,
  rating int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, log_date)
);

-- habit_completions: normalizes the completed[] array
create table if not exists habit_completions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  day_log_id uuid not null references day_logs(id) on delete cascade,
  habit_id uuid not null references habits(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique(day_log_id, habit_id)
);

-- user_settings: JSON blob for preferences
create table if not exists user_settings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade unique,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- notion_sync_configs: supports multiple Notion databases
create table if not exists notion_sync_configs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  database_id text not null,
  database_type text not null default 'tasks',
  poll_interval_ms int not null default 300000,
  is_enabled boolean not null default false,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ══════════════════════════════════════════
--  INDEXES
-- ══════════════════════════════════════════
create index if not exists idx_habits_user_id on habits(user_id);
create index if not exists idx_habits_category_id on habits(category_id);
create index if not exists idx_day_logs_user_id on day_logs(user_id);
create index if not exists idx_day_logs_log_date on day_logs(user_id, log_date);
create index if not exists idx_habit_completions_day_log on habit_completions(day_log_id);
create index if not exists idx_habit_completions_habit on habit_completions(habit_id);
create index if not exists idx_notion_sync_configs_user on notion_sync_configs(user_id);

-- ══════════════════════════════════════════
--  UPDATED_AT TRIGGER
-- ══════════════════════════════════════════
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at before update on users for each row execute function update_updated_at();
create trigger set_updated_at before update on categories for each row execute function update_updated_at();
create trigger set_updated_at before update on habits for each row execute function update_updated_at();
create trigger set_updated_at before update on day_logs for each row execute function update_updated_at();
create trigger set_updated_at before update on user_settings for each row execute function update_updated_at();
create trigger set_updated_at before update on notion_sync_configs for each row execute function update_updated_at();

-- ══════════════════════════════════════════
--  SEED: Default user + categories
-- ══════════════════════════════════════════
insert into users (id, display_name)
values ('00000000-0000-0000-0000-000000000001', 'Adventurer')
on conflict (id) do nothing;

insert into categories (user_id, slug, name, color, keywords, sort_order) values
  ('00000000-0000-0000-0000-000000000001', 'builder',  'Builder',  'pack-builder',  array['build','code','dev','ship','deploy','fix','bug','feature','engineer','program','debug','refactor','test','api'], 0),
  ('00000000-0000-0000-0000-000000000001', 'revenue',  'Revenue',  'pack-revenue',  array['revenue','money','income','monetize','automat','pipeline','sell','pricing','profit','finance','fba','amazon'], 1),
  ('00000000-0000-0000-0000-000000000001', 'creator',  'Creator',  'pack-creator',  array['content','create','hook','angle','post','hermes','social','media','newsletter','blog','video','signal'], 2),
  ('00000000-0000-0000-0000-000000000001', 'artist',   'Artist',   'pack-artist',   array['music','lyric','freestyle','write','song','beat','rap','scheme','rhyme','art','listen','practice'], 3),
  ('00000000-0000-0000-0000-000000000001', 'body',     'Body',     'pack-body',     array['workout','exercise','gym','walk','yoga','stretch','meal','eat','health','body','mobility','fitness','run'], 4),
  ('00000000-0000-0000-0000-000000000001', 'systems',  'Systems',  'pack-systems',  array['system','review','plan','brief','wrap','organize','journal','reflect','morning','evening','check-in','admin'], 5)
on conflict (user_id, slug) do nothing;

-- ══════════════════════════════════════════
--  RLS: Permissive for v1 (single-user)
-- ══════════════════════════════════════════
alter table users enable row level security;
alter table categories enable row level security;
alter table habits enable row level security;
alter table day_logs enable row level security;
alter table habit_completions enable row level security;
alter table user_settings enable row level security;
alter table notion_sync_configs enable row level security;

-- Allow all for v1 (no auth required)
create policy "allow_all" on users for all using (true) with check (true);
create policy "allow_all" on categories for all using (true) with check (true);
create policy "allow_all" on habits for all using (true) with check (true);
create policy "allow_all" on day_logs for all using (true) with check (true);
create policy "allow_all" on habit_completions for all using (true) with check (true);
create policy "allow_all" on user_settings for all using (true) with check (true);
create policy "allow_all" on notion_sync_configs for all using (true) with check (true);

-- ══════════════════════════════════════════
--  VIEW: user_total_xp
--  (xp_events table added in Phase 3)
-- ══════════════════════════════════════════
create or replace view user_total_xp as
select
  user_id,
  coalesce(sum(xp_earned), 0) as total_xp
from day_logs
group by user_id;

-- ══════════════════════════════════════════
--  V2 AUTH POLICIES (commented out for later)
-- ══════════════════════════════════════════
/*
-- Drop allow_all policies, then:
-- create policy "users_own" on users for all using (auth.uid() = id);
-- create policy "categories_own" on categories for all using (auth.uid() = user_id);
-- create policy "habits_own" on habits for all using (auth.uid() = user_id);
-- create policy "day_logs_own" on day_logs for all using (auth.uid() = user_id);
-- create policy "habit_completions_own" on habit_completions for all using (auth.uid() = user_id);
-- create policy "user_settings_own" on user_settings for all using (auth.uid() = user_id);
-- create policy "notion_sync_configs_own" on notion_sync_configs for all using (auth.uid() = user_id);
*/

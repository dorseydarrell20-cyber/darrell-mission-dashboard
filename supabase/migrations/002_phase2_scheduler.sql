-- Quest Log v2.0 Phase 2 Schema — Smart Scheduler
-- Run after 001_phase1_schema.sql

-- ══════════════════════════════════════════
--  TABLES
-- ══════════════════════════════════════════

-- time_blocks: recurring schedule blocks
create table if not exists time_blocks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  day_of_week int check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  block_type text not null default 'flex'
    check (block_type in ('deep_work','light_work','break','personal','flex')),
  energy_required int not null default 3
    check (energy_required between 1 and 5),
  label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- scheduled_tasks: tasks assigned to dates/blocks
create table if not exists scheduled_tasks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  title text not null,
  description text,
  category_id uuid references categories(id) on delete set null,
  scheduled_date date,
  time_block_id uuid references time_blocks(id) on delete set null,
  estimated_minutes int not null default 30,
  priority int not null default 3
    check (priority between 1 and 5),
  status text not null default 'pending'
    check (status in ('pending','in_progress','done','deferred')),
  source text not null default 'manual'
    check (source in ('manual','notion','goal')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ══════════════════════════════════════════
--  INDEXES
-- ══════════════════════════════════════════
create index if not exists idx_time_blocks_user_id on time_blocks(user_id);
create index if not exists idx_scheduled_tasks_user_id on scheduled_tasks(user_id);
create index if not exists idx_scheduled_tasks_date on scheduled_tasks(user_id, scheduled_date);
create index if not exists idx_scheduled_tasks_block on scheduled_tasks(time_block_id);

-- ══════════════════════════════════════════
--  UPDATED_AT TRIGGERS
-- ══════════════════════════════════════════
create trigger set_updated_at before update on time_blocks
  for each row execute function update_updated_at();
create trigger set_updated_at before update on scheduled_tasks
  for each row execute function update_updated_at();

-- ══════════════════════════════════════════
--  RLS: Permissive for v1 (single-user)
-- ══════════════════════════════════════════
alter table time_blocks enable row level security;
alter table scheduled_tasks enable row level security;

create policy "allow_all" on time_blocks for all using (true) with check (true);
create policy "allow_all" on scheduled_tasks for all using (true) with check (true);

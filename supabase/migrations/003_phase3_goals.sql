-- Quest Log v2.0 Phase 3: Goal Tracker
-- Goals, milestones, and XP events

-- ══════════════════════════════════════════
--  TABLES
-- ══════════════════════════════════════════

-- goals: hierarchical goal tracking
create table if not exists goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  parent_id uuid references goals(id) on delete set null,
  category_id uuid references categories(id) on delete set null,
  tier text not null check (tier in ('decade', 'annual', 'quarterly', 'monthly', 'weekly')),
  title text not null,
  description text,
  status text not null default 'active' check (status in ('active', 'completed', 'abandoned')),
  target_date date,
  xp_reward int not null default 100,
  progress_pct int not null default 0,
  ai_breakdown jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- milestones: sub-tasks within a goal
create table if not exists milestones (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  goal_id uuid not null references goals(id) on delete cascade,
  title text not null,
  xp_reward int not null default 50,
  is_boss_fight boolean not null default false,
  status text not null default 'active' check (status in ('locked', 'active', 'completed')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- xp_events: non-habit XP earnings
create table if not exists xp_events (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  source_type text not null check (source_type in ('milestone', 'boss_fight', 'bonus', 'streak_reward')),
  source_id uuid,
  xp_amount int not null,
  description text,
  earned_at timestamptz not null default now()
);

-- ══════════════════════════════════════════
--  INDEXES
-- ══════════════════════════════════════════
create index if not exists idx_goals_user_id on goals(user_id);
create index if not exists idx_goals_parent_id on goals(parent_id);
create index if not exists idx_goals_status on goals(status);
create index if not exists idx_milestones_goal_id on milestones(goal_id);
create index if not exists idx_milestones_status on milestones(status);
create index if not exists idx_xp_events_user_id on xp_events(user_id);
create index if not exists idx_xp_events_earned_at on xp_events(earned_at);

-- ══════════════════════════════════════════
--  UPDATED_AT TRIGGERS
-- ══════════════════════════════════════════
create trigger set_updated_at before update on goals for each row execute function update_updated_at();
create trigger set_updated_at before update on milestones for each row execute function update_updated_at();

-- ══════════════════════════════════════════
--  RLS: Permissive for v1 (single-user)
-- ══════════════════════════════════════════
alter table goals enable row level security;
alter table milestones enable row level security;
alter table xp_events enable row level security;

create policy "allow_all" on goals for all using (true) with check (true);
create policy "allow_all" on milestones for all using (true) with check (true);
create policy "allow_all" on xp_events for all using (true) with check (true);

-- ══════════════════════════════════════════
--  UPDATE VIEW: user_total_xp (include xp_events)
-- ══════════════════════════════════════════
create or replace view user_total_xp as
select
  coalesce(u.user_id, x.user_id) as user_id,
  coalesce(u.day_xp, 0) + coalesce(x.event_xp, 0) as total_xp
from
  (select user_id, sum(xp_earned) as day_xp from day_logs group by user_id) u
full outer join
  (select user_id, sum(xp_amount) as event_xp from xp_events group by user_id) x
on u.user_id = x.user_id;

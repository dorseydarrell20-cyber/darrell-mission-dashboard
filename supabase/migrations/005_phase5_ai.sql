-- Quest Log v2.0 Phase 5: AI Strategy Lab
-- AI briefings, saved insights, usage tracking, and day log reflections

-- ══════════════════════════════════════════
--  TABLES
-- ══════════════════════════════════════════

-- ai_briefings: cached daily/weekly AI-generated briefings
create table if not exists ai_briefings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  briefing_type text not null check (briefing_type in ('daily', 'weekly')),
  content text not null,
  context_snapshot jsonb,
  generated_at timestamptz not null default now(),
  regeneration_count int default 0
);

-- ai_saved_insights: saved simulation/chat responses
create table if not exists ai_saved_insights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  sim_type text not null check (sim_type in ('rebalancing', 'schedule', 'goal_timeline', 'custom')),
  question text not null,
  response text not null,
  context_snapshot jsonb,
  tags text[],
  created_at timestamptz default now()
);

-- ai_usage_log: token/cost tracking per API call
create table if not exists ai_usage_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  function_name text not null,
  model text not null,
  input_tokens int,
  output_tokens int,
  cost_usd numeric(10,6),
  created_at timestamptz default now()
);

-- ══════════════════════════════════════════
--  ALTER day_logs: reflection columns
-- ══════════════════════════════════════════

-- Add CHECK constraint to existing rating column
alter table day_logs drop constraint if exists day_logs_rating_check;
alter table day_logs add constraint day_logs_rating_check check (rating >= 1 and rating <= 5);

-- New reflection columns
alter table day_logs add column if not exists notes_well text;
alter table day_logs add column if not exists notes_improve text;
alter table day_logs add column if not exists reflected_at timestamptz;

-- ══════════════════════════════════════════
--  INDEXES
-- ══════════════════════════════════════════
create index if not exists idx_ai_usage_log_user_created on ai_usage_log(user_id, created_at);
create index if not exists idx_ai_briefings_user_generated on ai_briefings(user_id, generated_at);

-- ══════════════════════════════════════════
--  RLS: Permissive for v1 (single-user)
-- ══════════════════════════════════════════
alter table ai_briefings enable row level security;
alter table ai_saved_insights enable row level security;
alter table ai_usage_log enable row level security;

create policy "allow_all" on ai_briefings for all using (true) with check (true);
create policy "allow_all" on ai_saved_insights for all using (true) with check (true);
create policy "allow_all" on ai_usage_log for all using (true) with check (true);

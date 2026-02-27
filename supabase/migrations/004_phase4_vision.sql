-- ═══════════════════════════════════════════
--  Phase 4: Vision Board
-- ═══════════════════════════════════════════

-- NOTE: Create storage bucket manually in Supabase dashboard:
-- Name: vision-board
-- Public: true
-- Max file size: 10MB
-- Allowed MIME types: image/jpeg, image/png, image/gif, image/webp, video/mp4, video/webm
-- Path pattern: vision-board/{user_id}/{item_id}/{filename}

create table if not exists vision_board_items (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references users(id) on delete cascade,
  category_id    uuid references categories(id) on delete set null,
  media_type     text not null check (media_type in ('image_url', 'video_url', 'quote', 'file')),
  url            text,
  storage_path   text,
  title          text,
  caption        text,
  tags           text[] default '{}',
  is_active      boolean default true,
  last_surfaced_at timestamptz,
  surface_count  int default 0,
  sort_order     int default 0,
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

-- Index for efficient queries
create index if not exists idx_vision_items_user_active
  on vision_board_items (user_id, is_active, last_surfaced_at);

create index if not exists idx_vision_items_category
  on vision_board_items (category_id);

-- RLS
alter table vision_board_items enable row level security;

create policy "allow_all" on vision_board_items
  for all
  using (true)
  with check (true);

-- Updated-at trigger (reuse existing function if available)
create or replace function update_vision_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger vision_board_items_updated_at
  before update on vision_board_items
  for each row
  execute function update_vision_updated_at();

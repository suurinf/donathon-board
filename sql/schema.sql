-- USERS
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  display_name text,
  role text default 'viewer' check (role in ('viewer','admin')),
  spin_last_at timestamptz,
  bonus_spins_left int default 0,
  created_at timestamptz default now()
);

-- ITEMS
create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rarity text not null check (rarity in ('common','rare','epic','legendary')),
  weight int not null default 1,
  enabled boolean not null default true,
  icon_url text,
  payload jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- LOOT TABLE
create table if not exists loot_table_items (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references items(id) on delete cascade,
  weight int not null default 1,
  enabled boolean not null default true
);

-- INVENTORY
create table if not exists inventory_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  item_id uuid references items(id) on delete set null,
  slot_index int not null check (slot_index between 0 and 2),
  created_at timestamptz default now()
);
create index on inventory_items (user_id);

-- SPINS LOG
create table if not exists spins_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  result_item_id uuid references items(id) on delete set null,
  reason text not null check (reason in ('daily','bonus','admin')),
  created_at timestamptz default now()
);
create index on spins_log (user_id);

-- BOARD
create table if not exists board_state (
  id bool primary key default true,
  current_cell int not null default 1,
  total_cells int not null default 30,
  effects jsonb default '{}'::jsonb,
  auto_daily_step boolean default false,
  updated_at timestamptz default now()
);

-- EVENTS LOG
create table if not exists events_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  type text not null,
  payload jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

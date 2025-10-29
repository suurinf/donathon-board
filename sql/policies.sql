alter table users enable row level security;
alter table items enable row level security;
alter table loot_table_items enable row level security;
alter table inventory_items enable row level security;
alter table spins_log enable row level security;
alter table board_state enable row level security;
alter table events_log enable row level security;

-- USERS
create policy users_select_self on users for select using (
  auth.uid() = id or exists (select 1 from users u where u.id = auth.uid() and u.role='admin')
);
create policy users_update_self on users for update using (
  auth.uid() = id or exists (select 1 from users u where u.id = auth.uid() and u.role='admin')
);
create policy users_insert_any on users for insert with check (true);

-- ITEMS
create policy items_select_all on items for select using (true);
create policy items_admin_ins on items for insert with check (
  exists (select 1 from users u where u.id = auth.uid() and u.role='admin')
);
create policy items_admin_upd on items for update using (
  exists (select 1 from users u where u.id = auth.uid() and u.role='admin')
);
create policy items_admin_del on items for delete using (
  exists (select 1 from users u where u.id = auth.uid() and u.role='admin')
);

-- LOOT TABLE
create policy loot_select_all on loot_table_items for select using (true);
create policy loot_admin_cud on loot_table_items for all using (
  exists (select 1 from users u where u.id = auth.uid() and u.role='admin')
);

-- INVENTORY
create policy inv_select_self on inventory_items for select using (
  user_id = auth.uid() or exists (select 1 from users u where u.id = auth.uid() and u.role='admin')
);

-- SPINS LOG
create policy spins_select_self on spins_log for select using (
  user_id = auth.uid() or exists (select 1 from users u where u.id = auth.uid() and u.role='admin')
);

-- BOARD
create policy board_select_all on board_state for select using (true);
create policy board_admin_update on board_state for update using (
  exists (select 1 from users u where u.id = auth.uid() and u.role='admin')
);

-- EVENTS
create policy events_admin_select on events_log for select using (
  exists (select 1 from users u where u.id = auth.uid() and u.role='admin')
);

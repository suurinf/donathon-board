insert into board_state (id, current_cell, total_cells) values (true, 1, 30)
  on conflict (id) do nothing;

insert into items (name, rarity, weight, enabled, icon_url, payload)
values
('50 приседаний','common', 20, true, '/icons/kenney/squats.png', '{"type":"physical","value":50}'),
('−1 клетка назад','rare', 8, true, '/icons/kenney/back1.png', '{"type":"board","delta":-1}'),
('+1 крутка сегодня','epic', 3, true, '/icons/kenney/plus1.png', '{"type":"bonus_spin"}'),
('Антидебаф','legendary', 1, true, '/icons/kenney/shield.png', '{"type":"antidebuff"}');

insert into loot_table_items (item_id, weight, enabled)
select id, weight, enabled from items;

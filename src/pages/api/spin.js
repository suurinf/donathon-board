import { supabaseService } from '@/lib/supabaseClient';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const supa = supabaseService();
  const { userId, reason } = req.body || {};
  if (!userId) return res.status(400).json({ error: 'userId required' });

  const { data: user, error: ue } = await supa.from('users').select('*').eq('id', userId).single();
  if (ue || !user) return res.status(404).json({ error: 'user not found' });

  const now = new Date();
  const cooldownHrs = Number(process.env.SPIN_COOLDOWN_HOURS || 24);
  const canDaily = !user.spin_last_at || ((now - new Date(user.spin_last_at)) / 36e5) >= cooldownHrs;

  const useReason = reason || 'daily';
  if (useReason === 'daily' && !canDaily) return res.status(429).json({ error: 'daily cooldown' });
  if (useReason === 'bonus' && (user.bonus_spins_left || 0) <= 0) return res.status(403).json({ error: 'no bonus spins' });

  const { data: loot, error: le } = await supa
    .from('loot_table_items')
    .select('id, weight, enabled, items(*)')
    .eq('enabled', true);
  if (le) return res.status(500).json({ error: le.message });
  if (!loot?.length) return res.status(400).json({ error: 'empty loot table' });

  const pool = loot.map((it) => ({ item: it.items, weight: it.weight }));
  const total = pool.reduce((s, x) => s + x.weight, 0);
  let r = Math.random() * total;
  let chosen = pool[0];
  for (const p of pool) { r -= p.weight; if (r <= 0) { chosen = p; break; } }

  const { count } = await supa.from('inventory_items').select('*', { head: true, count: 'exact' }).eq('user_id', userId);
  if ((count ?? 0) >= 3) return res.status(409).json({ error: 'inventory full' });

  const { error: iErr } = await supa.from('inventory_items').insert({ user_id: userId, item_id: chosen.item.id, slot_index: (count ?? 0) });
  if (iErr) return res.status(500).json({ error: iErr.message });

  const updates = {};
  if (useReason === 'daily') updates.spin_last_at = now.toISOString();
  if (useReason === 'bonus') updates.bonus_spins_left = (user.bonus_spins_left || 0) - 1;
  if (Object.keys(updates).length) {
    const { error: uErr } = await supa.from('users').update(updates).eq('id', userId);
    if (uErr) return res.status(500).json({ error: uErr.message });
  }

  const { error: sErr } = await supa.from('spins_log').insert({ user_id: userId, result_item_id: chosen.item.id, reason: useReason });
  if (sErr) return res.status(500).json({ error: sErr.message });

  res.status(200).json({ item: chosen.item });
}

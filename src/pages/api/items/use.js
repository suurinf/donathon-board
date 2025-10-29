import { supabaseService } from '@/lib/supabaseClient';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { userId, inventoryItemId } = req.body || {};
  if (!userId || !inventoryItemId) return res.status(400).json({ error: 'userId and inventoryItemId required' });

  const supa = supabaseService();
  const { data: inv, error: e } = await supa
    .from('inventory_items')
    .select('id, user_id, item_id, slot_index, items(*)')
    .eq('id', inventoryItemId)
    .single();
  if (e || !inv || inv.user_id !== userId) return res.status(404).json({ error: 'item not found' });

  const payload = inv.items?.payload || {};
  if (payload.type === 'bonus_spin') {
    const { data: u } = await supa.from('users').select('bonus_spins_left').eq('id', userId).single();
    const { error: e1 } = await supa.from('users').update({ bonus_spins_left: (u?.bonus_spins_left || 0) + 1 }).eq('id', userId);
    if (e1) return res.status(500).json({ error: e1.message });
  }
  // TODO: implement other payload types as needed

  const { error: e2 } = await supa.from('inventory_items').delete().eq('id', inventoryItemId);
  if (e2) return res.status(500).json({ error: e2.message });

  await supa.from('events_log').insert({ user_id: userId, type: 'use_item', payload });
  res.status(200).json({ ok: true });
}

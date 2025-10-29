import { supabaseService } from '@/lib/supabaseClient';

export default async function handler(req, res) {
  const { userId } = req.query || {};
  if (!userId) return res.status(400).json({ error: 'userId required' });
  const supa = supabaseService();
  const { data, error } = await supa
    .from('inventory_items')
    .select('id, slot_index, items(name, rarity, icon_url, payload)')
    .eq('user_id', userId)
    .order('slot_index', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.status(200).json({ items: data || [] });
}

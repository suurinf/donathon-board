import { supabaseService } from '@/lib/supabaseClient';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { adminId, current_cell, total_cells } = req.body || {};
  const supa = supabaseService();

  const { data: admin } = await supa.from('users').select('role').eq('id', adminId).single();
  if (!admin || admin.role !== 'admin') return res.status(403).json({ error: 'not admin' });

  const payload = {};
  if (typeof current_cell === 'number') payload.current_cell = current_cell;
  if (typeof total_cells === 'number') payload.total_cells = total_cells;

  const { error } = await supa.from('board_state').update(payload).eq('id', true);
  if (error) return res.status(500).json({ error: error.message });

  await supa.from('events_log').insert({ type: 'move', payload });
  res.status(200).json({ ok: true });
}

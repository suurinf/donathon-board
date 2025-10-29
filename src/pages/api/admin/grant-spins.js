import { supabaseService } from '@/lib/supabaseClient';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { adminId, targetUserId, amount } = req.body || {};
  if (!adminId || !targetUserId || !amount) return res.status(400).json({ error: 'params required' });
  const supa = supabaseService();

  const { data: admin } = await supa.from('users').select('role').eq('id', adminId).single();
  if (!admin || admin.role !== 'admin') return res.status(403).json({ error: 'not admin' });

  const { data: user } = await supa.from('users').select('bonus_spins_left').eq('id', targetUserId).single();
  if (!user) return res.status(404).json({ error: 'target not found' });

  const { error } = await supa.from('users')
    .update({ bonus_spins_left: (user.bonus_spins_left || 0) + Number(amount) })
    .eq('id', targetUserId);
  if (error) return res.status(500).json({ error: error.message });

  await supa.from('events_log').insert({ user_id: targetUserId, type: 'grant_spins', payload: { amount, by: adminId } });
  res.status(200).json({ ok: true });
}

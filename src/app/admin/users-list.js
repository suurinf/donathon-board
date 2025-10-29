import { supabaseService } from '@/lib/supabaseClient';

export default async function handler(req, res) {
  const supa = supabaseService();

  const pageSize = Math.max(1, Math.min(100, Number(req.query.pageSize) || 20));
  const page = Math.max(1, Number(req.query.page) || 1);
  const q = (req.query.q || '').trim();

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supa
    .from('users')
    .select('id, email, display_name, role, bonus_spins_left, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (q) {
    query = query.ilike('email', `%${q}%`);
  }

  const { data, error, count } = await query;
  if (error) return res.status(500).json({ error: error.message });

  res.status(200).json({ items: data || [], total: count ?? 0, page, pageSize });
}

import { supabaseService } from '@/lib/supabaseClient';

export default async function handler(req, res) {
  const supa = supabaseService();
  const { data, error } = await supa.from('board_state').select('current_cell,total_cells').single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(200).json(data || { current_cell: 1, total_cells: 30 });
}

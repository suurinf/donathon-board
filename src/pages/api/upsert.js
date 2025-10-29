import { supabaseService } from '@/lib/supabaseClient';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { user } = req.body || {};
  if (!user?.id || !user?.email) return res.status(400).json({ error: 'no user' });

  const supa = supabaseService();
  // создаём (или обновляем) запись в нашей таблице users
  const display = user.email.split('@')[0];
  await supa.from('users').upsert({
    id: user.id, email: user.email, display_name: display
  }, { onConflict: 'id' });

  res.status(200).json({ ok: true });
}

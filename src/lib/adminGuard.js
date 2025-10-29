import { supabaseBrowser } from '@/lib/supabaseClient';

const KEY = 'meRoleCache';
const TTL_MS = 5 * 60 * 1000; // 5 минут

function readCache() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const { role, uid, ts, me } = JSON.parse(raw);
    if (!role || !uid || !ts) return null;
    if (Date.now() - ts > TTL_MS) return null;
    return { role, uid, me };
  } catch { return null; }
}

function writeCache(obj) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...obj, ts: Date.now() })); } catch {}
}

export async function requireAdmin() {
  const supa = supabaseBrowser();

  // 0) кто залогинен
  const { data: auth } = await supa.auth.getUser();
  const uid = auth.user?.id;
  if (!uid) return { ok:false, reason:'not-auth' };

  // 1) моментальная проверка из кэша
  const cached = readCache();
  if (cached && cached.uid === uid) {
    return { ok: cached.role === 'admin', uid, me: cached.me };
  }

  // 2) быстрый путь через RLS (если политика users_select_self настроена)
  try {
    const { data: me, error } = await supa
      .from('users')
      .select('id, role, email, display_name')
      .eq('id', uid)
      .single();

    if (!error && me) {
      writeCache({ role: me.role, uid, me });
      return { ok: me.role === 'admin', uid, me };
    }
  } catch {}

  // 3) фоллбэк на серверный эндпоинт (SERVICE_ROLE)
  const r = await fetch('/api/admin/is-admin', {
    method:'POST',
    headers:{ 'Content-Type':'application/json' },
    body: JSON.stringify({ userId: uid })
  });
  const j = await r.json();
  if (j?.me) writeCache({ role: j.me.role, uid, me: j.me });
  return { ok: !!j.ok, uid, me: j.me, reason: j.ok ? undefined : 'not-admin' };
}

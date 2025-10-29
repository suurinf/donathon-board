'use client';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseClient';
import { requireAdmin } from '@/lib/adminGuard';

const PAGE_SIZE = 20;

export default function AdminUsersPage() {
  const [me, setMe] = useState(null);
  const [list, setList] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [amount, setAmount] = useState(1);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      const check = await requireAdmin();
      if (!check.ok) { setMsg('Нет доступа'); return; }
      setMe(check.me);
      await load(1, '');
    })();
  }, []);

  async function load(nextPage = page, query = q) {
    setMsg('Загружаю...');
    const params = new URLSearchParams({
      page: String(nextPage),
      pageSize: String(PAGE_SIZE),
      q: query || ''
    });
    const r = await fetch(`/api/admin/users-list?` + params.toString());
    const j = await r.json();
    if (!r.ok) { setMsg(j.error || 'Ошибка'); return; }
    setList(j.items || []);
    setTotal(j.total || 0);
    setPage(j.page || nextPage);
    setMsg('');
  }

  async function grant(uid, n) {
    if (!me) return;
    setMsg('Выдаю...');
    const r = await fetch('/api/admin/grant-spins', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ adminId: me.id, targetUserId: uid, amount: n })
    });
    const j = await r.json();
    if (!r.ok) { setMsg(j.error || 'Ошибка'); return; }
    setMsg('Ок'); await load(page, q);
  }

  async function setRole(uid, role) {
    // смена роли можно оставить клиентской — политика обновления у нас есть для админа
    const supa = supabaseBrowser();
    const { error } = await supa.from('users').update({ role }).eq('id', uid);
    if (error) { setMsg(error.message); return; }
    setMsg('Роль обновлена'); await load(page, q);
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <h1>Админ — Пользователи</h1>

      <div style={{display:'flex', gap:8, alignItems:'center', marginBottom:12}}>
        <input
          placeholder="поиск по email (необязательно)"
          value={q}
          onChange={e=>setQ(e.target.value)}
          style={{padding:8, borderRadius:8, border:'1px solid #2a3447', background:'#0f141c', color:'#e6e6e6', width:320}}
        />
        <button onClick={()=>load(1, q)} style={{padding:'8px 12px', borderRadius:8}}>Найти</button>
        <button onClick={()=>{ setQ(''); load(1, ''); }} style={{padding:'8px 12px', borderRadius:8}}>Сброс</button>

        <div style={{marginLeft:'auto', opacity:.8}}>
          Всего: {total} · Стр. {page}/{pages}
        </div>
      </div>

      <div style={{display:'flex', gap:6, marginBottom:12}}>
        <button disabled={page<=1} onClick={()=>load(page-1, q)} style={{padding:'6px 10px', borderRadius:8}}>&larr; Назад</button>
        <button disabled={page>=pages} onClick={()=>load(page+1, q)} style={{padding:'6px 10px', borderRadius:8}}>Вперёд &rarr;</button>
      </div>

      {msg && <p style={{opacity:.8, marginBottom:8}}>{msg}</p>}

      <div style={{display:'grid', gap:8}}>
        {list.map(u=>(
          <div key={u.id} style={{padding:10, border:'1px solid #2a3447', borderRadius:10, background:'#151b26'}}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:8}}>
              <div>
                <div style={{fontWeight:700}}>{u.email}</div>
                <div style={{opacity:.7}}>
                  {u.display_name || '—'} · role: {u.role} · bonus: {u.bonus_spins_left ?? 0}
                </div>
              </div>
              <div style={{display:'flex', gap:8, alignItems:'center'}}>
                <button onClick={()=>grant(u.id, 1)} style={{padding:'6px 10px', borderRadius:8}}>+1</button>
                <button onClick={()=>grant(u.id, 5)} style={{padding:'6px 10px', borderRadius:8}}>+5</button>
                <input
                  type="number" min={1} value={amount}
                  onChange={e=>setAmount(+e.target.value)}
                  style={{width:80, padding:6, borderRadius:8, border:'1px solid #2a3447', background:'#0f141c', color:'#e6e6e6'}}
                />
                <button onClick={()=>grant(u.id, amount)} style={{padding:'6px 10px', borderRadius:8}}>Выдать N</button>
                <select value={u.role} onChange={e=>setRole(u.id, e.target.value)} style={{padding:'6px 10px', borderRadius:8}}>
                  <option value="viewer">viewer</option>
                  <option value="admin">admin</option>
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>

      {pages > 1 && (
        <div style={{display:'flex', gap:6, marginTop:12}}>
          <button disabled={page<=1} onClick={()=>load(page-1, q)} style={{padding:'6px 10px', borderRadius:8}}>&larr; Назад</button>
          <button disabled={page>=pages} onClick={()=>load(page+1, q)} style={{padding:'6px 10px', borderRadius:8}}>Вперёд &rarr;</button>
        </div>
      )}
    </div>
  );
}

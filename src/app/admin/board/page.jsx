'use client';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseClient';
import { requireAdmin } from '@/lib/adminGuard';

export default function AdminBoardPage() {
  const [ready, setReady] = useState(false);
  const [me, setMe] = useState(null);
  const [state, setState] = useState({ current_cell: 1, total_cells: 30 });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      const check = await requireAdmin();
      if (!check.ok) { setMsg('Нет доступа (нужна роль admin)'); return; }
      setMe(check.me);
      await refresh();
      setReady(true);
    })();
  }, []);

  async function refresh() {
    setMsg('Загружаю...');
    const r = await fetch('/api/board/state');
    const j = await r.json();
    if (!r.ok) { setMsg(j.error || 'Ошибка'); return; }
    setState(j); setMsg('');
  }

  async function save(patch) {
    const body = {
      adminId: me.id,
      current_cell: patch.current_cell ?? state.current_cell,
      total_cells: patch.total_cells ?? state.total_cells
    };
    setMsg('Сохраняю...');
    const r = await fetch('/api/admin/board', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify(body)
    });
    const j = await r.json();
    if (!r.ok) { setMsg(j.error || 'Ошибка'); return; }
    setMsg('Ок'); await refresh();
  }

  if (!ready) return <p>{msg || 'Проверяю права...'}</p>;

  return (
    <div>
      <h1>Админ — Доска</h1>
      <div style={{display:'grid', gap:10, maxWidth:420}}>
        <label>Текущая клетка
          <input type="number" value={state.current_cell}
                 onChange={e=>setState(s=>({...s, current_cell:+e.target.value}))}
                 style={{width:'100%', padding:8, borderRadius:8, border:'1px solid #2a3447', background:'#0f141c', color:'#e6e6e6'}}/>
        </label>
        <div style={{display:'flex', gap:8}}>
          <button onClick={()=>save({ current_cell: state.current_cell - 1 })}
                  style={{padding:'6px 10px', borderRadius:8}}>−1</button>
          <button onClick={()=>save({ current_cell: state.current_cell + 1 })}
                  style={{padding:'6px 10px', borderRadius:8}}>+1</button>
          <button onClick={()=>save({})}
                  style={{marginLeft:'auto', padding:'6px 12px', borderRadius:8, background:'#3a6ff7', border:'none', color:'#fff'}}>Сохранить</button>
        </div>

        <label>Всего клеток
          <input type="number" value={state.total_cells}
                 onChange={e=>setState(s=>({...s, total_cells:+e.target.value}))}
                 style={{width:'100%', padding:8, borderRadius:8, border:'1px solid #2a3447', background:'#0f141c', color:'#e6e6e6'}}/>
        </label>
        <button onClick={()=>save({})}
                style={{padding:'6px 12px', borderRadius:8, background:'#3a6ff7', border:'none', color:'#fff', width:140}}>Сохранить</button>
      </div>
      {msg && <p style={{marginTop:10, opacity:.8}}>{msg}</p>}
    </div>
  );
}

'use client';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseClient';

export default function InventoryPage() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');

  async function load() {
    setMsg('Загружаю...');
    const supa = supabaseBrowser();
    const { data } = await supa.auth.getUser();
    const userId = data.user?.id;
    if (!userId) { setMsg('Войдите по email'); return; }

    const r = await fetch('/api/inventory?userId=' + encodeURIComponent(userId));
    const j = await r.json();
    if (!r.ok) { setMsg(j.error || 'Ошибка'); return; }
    setItems(j.items || []);
    setMsg('');
  }

  async function useItem(id) {
    setMsg('Применяю...');
    const supa = supabaseBrowser();
    const { data } = await supa.auth.getUser();
    const userId = data.user?.id;
    if (!userId) { setMsg('Войдите по email'); return; }

    const r = await fetch('/api/items/use', { method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ userId, inventoryItemId: id })
    });
    const j = await r.json();
    if (!r.ok) { setMsg(j.error || 'Ошибка'); return; }
    setMsg('Ок'); load();
  }

  return (
    <div>
      <h1>Инвентарь (3 слота)</h1>
      <div style={{display:'flex', gap:8, alignItems:'center', marginBottom:12}}>
        <button onClick={load} style={{padding:'8px 14px', borderRadius:10, background:'#3a6ff7', border:'none', color:'#fff'}}>Обновить</button>
      </div>
      {msg && <p>{msg}</p>}
      <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:12}}>
        {Array.from({length:3}).map((_,i)=>{
          const inv = items[i];
          return (
            <div key={i} style={{padding:12, borderRadius:10, background:'#151b26', minHeight:120, border:'1px solid #2a3447'}}>
              {inv ? (
                <div>
                  <div style={{display:'flex', gap:10, alignItems:'center'}}>
                    {inv.items?.icon_url && <img src={inv.items.icon_url} width={40} height={40} alt="" />}
                    <div>
                      <div style={{fontWeight:700}}>{inv.items?.name}</div>
                      <div style={{opacity:.7}}>{inv.items?.rarity}</div>
                    </div>
                  </div>
                  <button onClick={()=>useItem(inv.id)} style={{marginTop:10, padding:'6px 10px', borderRadius:8, background:'#2d8f52', color:'#fff', border:'none'}}>Использовать</button>
                </div>
              ) : (
                <div style={{opacity:.6}}>Пустой слот</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

'use client';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseClient';

export default function WheelPage() {
  const [msg, setMsg] = useState('');
  const [item, setItem] = useState(null);
  const [reason, setReason] = useState('daily');

  const spin = async () => {
    setMsg('Крутим...');
    setItem(null);
    const supa = supabaseBrowser();
    const { data } = await supa.auth.getUser();
    const userId = data.user?.id;
    if (!userId) { setMsg('Войдите по email (кнопка «Войти» сверху)'); return; }

    const r = await fetch('/api/spin', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ userId, reason })
    });
    const j = await r.json();
    if (!r.ok) { setMsg(j.error || 'Ошибка'); return; }
    setItem(j.item);
    setMsg('Успех!');
  };

  return (
    <div>
      <h1>Рулетка</h1>
      <div style={{display:'flex', gap:8, alignItems:'center', marginBottom:12}}>
        <select value={reason} onChange={e=>setReason(e.target.value)} style={{padding:8, borderRadius:8, background:'#0f141c', color:'#e6e6e6'}}>
          <option value="daily">daily</option>
          <option value="bonus">bonus</option>
          <option value="admin">admin</option>
        </select>
        <button onClick={spin} style={{padding:'8px 14px', borderRadius:10, background:'#3a6ff7', border:'none', color:'#fff'}}>Крутить</button>
      </div>
      {msg && <p>{msg}</p>}
      {item && (
        <div style={{marginTop:12, padding:12, background:'#151b26', borderRadius:10}}>
          <div style={{display:'flex', gap:12, alignItems:'center'}}>
            {item.icon_url && <img src={item.icon_url} width={48} height={48} alt="" />}
            <div>
              <div style={{fontWeight:700}}>{item.name}</div>
              <div style={{opacity:.7}}>Редкость: {item.rarity}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

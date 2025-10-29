'use client';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseClient';
import { requireAdmin } from '@/lib/adminGuard';

export default function AdminLootPage() {
  const [ok, setOk] = useState(false);
  const [items, setItems] = useState([]);
  const [loot, setLoot] = useState([]);
  const [selectItemId, setSelectItemId] = useState('');
  const [weight, setWeight] = useState(1);
  const [msg, setMsg] = useState('');

  useEffect(()=>{(async()=>{
    const chk = await requireAdmin(); if (!chk.ok) { setMsg('Нет доступа'); return; }
    setOk(true); await refresh();
  })()},[]);

  async function refresh() {
    const supa = supabaseBrowser();
    setMsg('Загружаю...');
    const { data: its } = await supa.from('items').select('id,name,rarity,icon_url,enabled').order('name');
    const { data: lt } = await supa
      .from('loot_table_items')
      .select('id, weight, enabled, items(id,name,rarity,icon_url)')
      .order('weight', { ascending:false });
    setItems(its || []); setLoot(lt || []); setMsg('');
  }

  async function addToLoot() {
    if (!selectItemId) return;
    const supa = supabaseBrowser();
    const { error } = await supa.from('loot_table_items').insert({ item_id: selectItemId, weight: Number(weight)||1, enabled:true });
    if (error) { setMsg(error.message); return; }
    setSelectItemId(''); setWeight(1); await refresh();
  }

  async function toggle(id, enabled) {
    const supa = supabaseBrowser();
    const { error } = await supa.from('loot_table_items').update({ enabled: !enabled }).eq('id', id);
    if (error) { setMsg(error.message); return; }
    await refresh();
  }

  async function updateWeight(id, newW) {
    const supa = supabaseBrowser();
    const { error } = await supa.from('loot_table_items').update({ weight: Number(newW)||1 }).eq('id', id);
    if (error) { setMsg(error.message); return; }
    await refresh();
  }

  async function remove(id) {
    const supa = supabaseBrowser();
    const { error } = await supa.from('loot_table_items').delete().eq('id', id);
    if (error) { setMsg(error.message); return; }
    await refresh();
  }

  if (!ok) return <p>{msg || 'Проверяю права...'}</p>;

  return (
    <div>
      <h1>Админ — Рулетка</h1>

      <div style={{margin:'12px 0', padding:12, background:'#151b26', borderRadius:10, border:'1px solid #2a3447'}}>
        <h3 style={{marginTop:0}}>Добавить предмет в пул</h3>
        <div style={{display:'flex', gap:8, alignItems:'center'}}>
          <select value={selectItemId} onChange={e=>setSelectItemId(e.target.value)} style={{padding:'6px 10px', borderRadius:8}}>
            <option value="">— выбрать предмет —</option>
            {items.map(i=><option key={i.id} value={i.id}>{i.name} ({i.rarity})</option>)}
          </select>
          <input type="number" min={1} value={weight} onChange={e=>setWeight(e.target.value)}
                 style={{width:100, padding:6, borderRadius:8, border:'1px solid #2a3447', background:'#0f141c', color:'#e6e6e6'}}/>
          <button onClick={addToLoot} style={{padding:'6px 12px', borderRadius:8, background:'#3a6ff7', border:'none', color:'#fff'}}>Добавить</button>
        </div>
      </div>

      {msg && <p style={{opacity:.8}}>{msg}</p>}

      <div style={{display:'grid', gap:8}}>
        {loot.map(l=>(
          <div key={l.id} style={{padding:10, border:'1px solid #2a3447', borderRadius:10, background:'#151b26'}}>
            <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:12}}>
              <div style={{display:'flex', alignItems:'center', gap:12}}>
                {l.items?.icon_url && <img src={l.items.icon_url} width={40} height={40} alt="" />}
                <div>
                  <div style={{fontWeight:700}}>{l.items?.name}</div>
                  <div style={{opacity:.7}}>{l.items?.rarity}</div>
                </div>
              </div>
              <div style={{display:'flex', gap:8, alignItems:'center'}}>
                <input type="number" min={1} defaultValue={l.weight}
                  onBlur={e=>updateWeight(l.id, e.target.value)}
                  style={{width:90, padding:6, borderRadius:8, border:'1px solid #2a3447', background:'#0f141c', color:'#e6e6e6'}}/>
                <button onClick={()=>toggle(l.id, l.enabled)} style={{padding:'6px 10px', borderRadius:8}}>
                  {l.enabled ? 'Отключить' : 'Включить'}
                </button>
                <button onClick={()=>remove(l.id)} style={{padding:'6px 10px', borderRadius:8}}>Удалить</button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

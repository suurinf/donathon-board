'use client';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseClient';
import { requireAdmin } from '@/lib/adminGuard';

const emptyForm = { name:'', rarity:'common', weight:1, enabled:true, icon_url:'', payload:'{}' };

export default function AdminItemsPage() {
  const [ok, setOk] = useState(false);
  const [list, setList] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [msg, setMsg] = useState('');

  useEffect(() => { (async () => {
    const chk = await requireAdmin(); if (!chk.ok) { setMsg('Нет доступа'); return; }
    setOk(true); await load();
  })(); }, []);

  async function load() {
    const supa = supabaseBrowser();
    const { data, error } = await supa.from('items').select('*').order('created_at', { ascending:false });
    if (error) { setMsg(error.message); return; }
    setList(data || []); setMsg('');
  }

  async function createItem() {
    const supa = supabaseBrowser();
    let payload;
    try { payload = JSON.parse(form.payload || '{}'); }
    catch { setMsg('payload должен быть валидным JSON'); return; }

    const { error } = await supa.from('items').insert({
      name: form.name,
      rarity: form.rarity,
      weight: Number(form.weight) || 1,
      enabled: !!form.enabled,
      icon_url: form.icon_url,
      payload
    });
    if (error) { setMsg(error.message); return; }
    setForm(emptyForm); await load();
  }

  async function updateField(id, patch) {
    const supa = supabaseBrowser();
    const { error } = await supa.from('items').update(patch).eq('id', id);
    if (error) { setMsg(error.message); return; }
    await load();
  }

  async function remove(id) {
    const supa = supabaseBrowser();
    const { error } = await supa.from('items').delete().eq('id', id);
    if (error) { setMsg(error.message); return; }
    await load();
  }

  if (!ok) return <p>{msg || 'Проверяю права...'}</p>;

  return (
    <div>
      <h1>Админ — Предметы</h1>

      <div style={{margin:'12px 0', padding:12, background:'#151b26', borderRadius:10, border:'1px solid #2a3447'}}>
        <h3 style={{marginTop:0}}>Создать предмет</h3>
        <div style={{display:'grid', gap:8, gridTemplateColumns:'1fr 1fr'}}>
          <input placeholder="Название" value={form.name} onChange={e=>setForm(f=>({...f, name:e.target.value}))} />
          <select value={form.rarity} onChange={e=>setForm(f=>({...f, rarity:e.target.value}))}>
            <option value="common">common</option><option value="rare">rare</option>
            <option value="epic">epic</option><option value="legendary">legendary</option>
          </select>
          <input type="number" placeholder="weight" value={form.weight} onChange={e=>setForm(f=>({...f, weight:e.target.value}))}/>
          <input placeholder="icon_url (/icons/kenney/...)" value={form.icon_url} onChange={e=>setForm(f=>({...f, icon_url:e.target.value}))}/>
          <label style={{gridColumn:'1 / span 2'}}>
            <span style={{display:'block', opacity:.8}}>payload (JSON)</span>
            <textarea rows={3} value={form.payload} onChange={e=>setForm(f=>({...f, payload:e.target.value}))} style={{width:'100%'}}/>
          </label>
        </div>
        <div style={{marginTop:8}}>
          <label><input type="checkbox" checked={form.enabled} onChange={e=>setForm(f=>({...f, enabled:e.target.checked}))}/> enabled</label>
        </div>
        <button onClick={createItem} style={{marginTop:8, padding:'6px 12px', borderRadius:8, background:'#3a6ff7', color:'#fff', border:'none'}}>Создать</button>
      </div>

      {msg && <p style={{opacity:.8}}>{msg}</p>}

      <div style={{display:'grid', gap:8}}>
        {list.map(it=>(
          <div key={it.id} style={{padding:10, border:'1px solid #2a3447', borderRadius:10, background:'#151b26'}}>
            <div style={{display:'flex', gap:12, alignItems:'center', justifyContent:'space-between'}}>
              <div style={{display:'flex', gap:12, alignItems:'center'}}>
                {it.icon_url && <img src={it.icon_url} width={40} height={40} alt="" />}
                <div>
                  <div style={{fontWeight:700}}>{it.name}</div>
                  <div style={{opacity:.7}}>{it.rarity} · weight: {it.weight} · {it.enabled ? 'enabled' : 'disabled'}</div>
                </div>
              </div>
              <div style={{display:'flex', gap:8}}>
                <button onClick={()=>updateField(it.id, { enabled: !it.enabled })} style={{padding:'6px 10px', borderRadius:8}}>
                  {it.enabled ? 'Отключить' : 'Включить'}
                </button>
                <button onClick={()=>remove(it.id)} style={{padding:'6px 10px', borderRadius:8}}>Удалить</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

'use client';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseClient';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  async function sendMagicLink() {
    const supa = supabaseBrowser();
    const { error } = await supa.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000' }
    });
    setMsg(error ? ('Ошибка: ' + error.message) : 'Ссылка отправлена! Проверь почту.');
  }

  return (
    <div>
      <h1>Войти по email</h1>
      <div style={{display:'flex', gap:8, marginTop:12}}>
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
          style={{padding:8, borderRadius:8, border:'1px solid #2a3447', background:'#0f141c', color:'#e6e6e6'}}
        />
        <button onClick={sendMagicLink} style={{padding:'8px 14px', borderRadius:10, background:'#3a6ff7', border:'none', color:'#fff'}}>
          Отправить ссылку
        </button>
      </div>
      {msg && <p style={{marginTop:8}}>{msg}</p>}
    </div>
  );
}

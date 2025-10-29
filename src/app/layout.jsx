'use client';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseClient';

export default function RootLayout({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const supa = supabaseBrowser();
    supa.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      if (data.user) {
        // апсертим запись в нашей таблице users
        fetch('/api/auth/upsert', {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ user: data.user })
        }).catch(()=>{});
      }
    });
    const { data: sub } = supa.auth.onAuthStateChange((_evt, sess) => {
      setUser(sess?.user ?? null);
      if (sess?.user) {
        fetch('/api/auth/upsert', {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ user: sess.user })
        }).catch(()=>{});
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function logout() {
    const supa = supabaseBrowser();
    await supa.auth.signOut();
  }

  return (
    <html lang="ru">
      <head><title>Donathon Board</title><meta charSet="utf-8" /></head>
      <body style={{fontFamily:'Inter, system-ui, Arial', margin:0, background:'#0b0d12', color:'#e6e6e6'}}>
        <div style={{maxWidth:960, margin:'0 auto', padding:'20px'}}>
          <nav style={{display:'flex', gap:12, marginBottom:20, alignItems:'center', justifyContent:'space-between'}}>
            <div style={{display:'flex', gap:12}}>
              <a href="/board">Доска</a>
              <a href="/wheel">Рулетка</a>
              <a href="/inventory">Инвентарь</a>
              <a href="/admin/items">Админ</a>
            </div>
            <div style={{display:'flex', gap:12}}>
              {user ? (
                <>
                  <span style={{opacity:.85}}>👤 {user.email}</span>
                  <button onClick={logout} style={{background:'transparent', border:'1px solid #2a3447', color:'#e6e6e6', borderRadius:8, padding:'6px 10px'}}>
                    Выйти
                  </button>
                </>
              ) : (
                <a href="/login">Войти</a>
              )}
            </div>
          </nav>
          {children}
        </div>
      </body>
    </html>
  );
}

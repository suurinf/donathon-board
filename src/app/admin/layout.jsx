export default function AdminLayout({ children }) {
  return (
    <div>
      <div style={{
        display:'flex', gap:12, alignItems:'center',
        marginBottom:16, padding:'10px 12px',
        background:'#121823', border:'1px solid #2a3447', borderRadius:12
      }}>
        <strong style={{marginRight:8}}>Админ:</strong>
        <a href="/admin/board">Доска</a>
        <a href="/admin/users">Пользователи</a>
        <a href="/admin/items">Предметы</a>
        <a href="/admin/loot">Рулетка</a>
      </div>
      {children}
    </div>
  );
}

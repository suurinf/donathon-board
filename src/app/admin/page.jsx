export default function AdminIndex() {
  return (
    <div>
      <h1>Админ — разделы</h1>
      <ul>
        <li><a href="/admin/board">Доска</a></li>
        <li><a href="/admin/users">Пользователи</a></li>
        <li><a href="/admin/items">Предметы</a></li>
        <li><a href="/admin/loot">Рулетка</a></li>
      </ul>
    </div>
  );
}

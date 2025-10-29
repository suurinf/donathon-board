'use client';
import { useEffect, useState } from 'react';

export default function BoardPage() {
  const [state, setState] = useState({ current_cell: 1, total_cells: 30 });

  useEffect(() => {
    fetch('/api/board/state').then(r=>r.json()).then(setState).catch(()=>{});
  }, []);

  const cells = Array.from({length: state.total_cells}, (_,i)=>i+1);
  const cols = 6;
  const rows = Math.ceil(cells.length/cols);

  function cellNumberAt(r,c) {
    const idx = r*cols + (r%2===0 ? c : (cols - 1 - c));
    return cells[idx];
  }

  return (
    <div>
      <h1>Доска ({state.current_cell}/{state.total_cells})</h1>
      <div style={{
        display:'grid',
        gridTemplateColumns:`repeat(${cols}, 1fr)`,
        gap:6,
        background:'#11151e',
        padding:8,
        borderRadius:12
      }}>
        {Array.from({length: rows}).map((_,r)=>(
          Array.from({length: cols}).map((__,c)=>{
            const num = cellNumberAt(r,c);
            if (!num) return <div key={`${r}-${c}`}></div>;
            const active = num === state.current_cell;
            return (
              <div key={`${r}-${c}`} style={{
                aspectRatio:'1 / 1',
                display:'flex', alignItems:'center', justifyContent:'center',
                borderRadius:10,
                background: active ? '#3a6ff7' : '#1b2230',
                outline: active ? '3px solid #9db6ff' : '1px solid #2a3447',
                fontWeight: active ? 700 : 500
              }}>{num}</div>
            );
          })
        ))}
      </div>
      <p style={{opacity:.7, marginTop:12}}>Сетка 5×6 (змейка). Кол-во клеток можно менять в админке.</p>
    </div>
  );
}

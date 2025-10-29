export function chooseWeighted(arr) {
  const pool = arr.filter(x => (x.enabled !== false) && x.weight > 0);
  if (!pool.length) return null;
  const total = pool.reduce((s, x) => s + x.weight, 0);
  let r = Math.random() * total;
  for (const it of pool) {
    r -= it.weight;
    if (r <= 0) return it;
  }
  return pool[pool.length - 1];
}

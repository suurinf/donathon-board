# Donathon Board (Next.js + Supabase) — Starter

## 0) Requirements
- Node.js 18+ (LTS recommended)
- Git
- Supabase account (Free)
- Vercel account (Free)

## 1) Setup (Local)
1. `npm install`
2. Create `.env.local` with:
```
NEXT_PUBLIC_SUPABASE_URL= https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY= <anon key>
SUPABASE_SERVICE_ROLE_KEY= <service_role key>
SPIN_COOLDOWN_HOURS=24
BOARD_DEFAULT_CELLS=30
```
3. Create a Supabase project → open `sql/schema.sql`, `sql/policies.sql`, `sql/seed.sql` and run in order.
4. `npm run dev` and open http://localhost:3000

## 2) Deploy (Vercel)
1. Push this project to GitHub.
2. Import repo in Vercel → add env vars (same as `.env.local`) → Deploy.
3. First login/register → set your `role='admin'` in the `users` table (Supabase Table Editor).
4. Use `/admin/*` to manage items, loot, users, board.

## 3) Pages
- `/board` public board (grid 5x6, 30 cells by default)
- `/wheel` spin page (daily + bonus spins if available)
- `/inventory` user inventory (3 slots)
- `/admin/items`, `/admin/loot`, `/admin/users`, `/admin/board`, `/admin/logs`

Icons: put PNG/SVG to `public/icons/kenney/` (Kenney CC0).

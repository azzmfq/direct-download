# DirectDownloadHub (Node + SQLite)

## Apa yang ada di repo ini
- Server Express (server.js) dengan endpoint:
  - `GET /api/links` — daftar link
  - `POST /api/links` — tambah link (butuh header `x-admin-key`)
  - `DELETE /api/links/:id` — hapus link (butuh header `x-admin-key`)
  - `GET /news?q=keyword` — proxy Google News RSS
- Admin panel: `public/admin.html` (simpan ADMIN_KEY di session)
- SQLite DB: `data.sqlite` (migrate script `node migrate.js`)
- Contoh integrasi AdSense: comment di `public/index.html`
- Simple affiliate link layout in sidebar

## Quickstart (local)
1. copy `.env.example` to `.env` and set `ADMIN_KEY`
2. `npm install`
3. `npm run migrate`
4. `npm start`
5. Buka `http://localhost:3000`

## Deploy (Heroku / Render)
- Heroku:
  1. Buat app, set Config Vars `ADMIN_KEY` dan `PORT` jika perlu.
  2. Push repository ke Heroku (git push heroku main).
  3. Jalankan `heroku run node migrate.js` once to create DB.
  Note: Heroku ephemeral filesystem — SQLite will not persist between dyno restarts. Use a managed database or switch to Postgres in production.

- Render:
  1. Create new Web Service, connect repo, build command `npm install`, start command `npm start`.
  2. Set environment variable `ADMIN_KEY`.
  Note: On Render, ephemeral filesystem too — use external DB for persistence if needed.

- Vercel:
  Vercel is optimized for serverless functions. You can adapt `server.js` to serverless functions or deploy the frontend static files to Vercel and keep Node server on Render/Heroku.

## Important notes
- Do not host or distribute copyrighted files without permission.
- For production monetization (AdSense), follow policies strictly.
- For persistence in production, use a proper managed DB (Postgres, MySQL) rather than SQLite on ephemeral hosts.

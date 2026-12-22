# SIMPOS Frontend (React + Vite + TypeScript)

Frontend MVP Manajemen Posyandu & Imunisasi. Saat ini memakai **mock API MSW** dengan data dummy sesuai kontrak `/api/v1`.

## Jalankan lokal

```powershell
npm install
npm run dev
```

Buka `http://localhost:5173`. Akun uji tersedia di halaman login (password `dummy123`).

## Script

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Dev server + MSW |
| `npm run build` | Type-check + build produksi ke `dist/` |
| `npm run preview` | Pratinjau hasil build |
| `npm test` | Unit test matriks hak akses |
| `npm run lint` | Oxlint |

## Environment

Salin `.env.example` ke `.env` bila perlu mengubah nilai:

- `VITE_API_BASE_URL` — default `/api/v1` (di dev di-proxy ke `localhost:8000` oleh Vite).
- `VITE_USE_MOCK` — default aktif (`true`); set **`false`** saat backend Laravel sudah live agar request tidak lagi ditangani MSW.

> `public/mockServiceWorker.js` wajib ada agar MSW bisa mendaftar. File ini ikut tersalin ke `dist/`.

## Deploy (statis)

Root directory: **`frontend`**, build command: `npm run build`, output: **`dist`**, Node `22`.

- **Vercel:** `vercel.json` melakukan SPA rewrite ke `/index.html`.
- **Cloudflare Pages:** `public/_redirects` melakukan SPA fallback (`/* /index.html 200`).
- **Cloudflare Workers (Static Assets):** publish folder **`dist/`**, bukan folder `frontend/`, dan aktifkan SPA fallback. Jangan upload source mentah (`src/`, `package.json`, `.env.example`).

Untuk UAT online, biarkan `VITE_USE_MOCK=true` (default). Saat backend siap, set `VITE_USE_MOCK=false` dan `VITE_API_BASE_URL=https://<api-host>/api/v1` di pengaturan environment platform deploy.

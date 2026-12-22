# SIMPOS - Sistem Informasi Manajemen Posyandu & Imunisasi (MVP)

Platform web dengan dua modul: **Manajemen Posyandu** dan **Monitoring Imunisasi**. Dibangun berdasarkan PRD/rancangan sistem di dokumen proyek.

> Status: tahap fondasi MVP (data dummy, belum untuk data nyata/pasien).

## Stack

- **Frontend:** React + TypeScript + Vite + Tailwind CSS
- **Backend:** Laravel (REST API) + Sanctum
- **Database:** PostgreSQL 17 (Docker)

## Prasyarat

- Docker Desktop
- PHP 8.2+ (disarankan 8.3) + Composer
- Node.js 20+ + npm

## Menjalankan secara lokal

### 1) Database (PostgreSQL)

Container PostgreSQL didefinisikan di `docker-compose.yml` (port host **5433** agar tidak bentrok dengan Postgres proyek lain di 5432).

```powershell
docker compose up -d
docker compose ps
```

Kredensial default (dev):

- Host: `127.0.0.1`
- Port: `5433`
- DB: `posyandu_db`
- User: `posyandu_user`
- Password: `posyandu_dev_2026`

### 2) Backend (Laravel)

```powershell
cd backend
copy .env.example .env
# pastikan DB_* di .env menunjuk ke Postgres di atas
composer install
php artisan key:generate
php artisan migrate
php artisan serve
```

API: `http://localhost:8000`

### 3) Frontend (React)

```powershell
cd frontend
npm install
npm run dev
```

Web: `http://localhost:5173`

## Struktur repo

```text
.
├─ docker-compose.yml   # PostgreSQL dev
├─ backend/             # Laravel REST API
├─ frontend/            # React + TS web app
└─ README.md
```

## Catatan penting (sesuai PRD)

- Gunakan **data dummy** untuk pengembangan/pengujian. Jangan masukkan data pasien nyata.
- NIK/nomor rekam medis **bukan primary key**; gunakan ID internal.
- Akses dibatasi role & wilayah kerja; catatan imunisasi hanya untuk tenaga kesehatan berwenang.
- Koreksi catatan penting wajib alasan + audit log.
- Sistem **bukan** alat keputusan klinis/diagnosis.
- Notifikasi tidak boleh memuat detail kesehatan.

## Deploy frontend (statis)

Untuk Vercel / Cloudflare Pages, atur **Root Directory = `frontend`**, **Build Command = `npm run build`**, **Output = `dist`**, Node 22. SPA fallback sudah disiapkan lewat `frontend/vercel.json` dan `frontend/public/_redirects`.

Mock API (MSW + data dummy) aktif secara default di dev maupun build produksi agar UAT bisa langsung dijalankan. Saat backend Laravel siap, set `VITE_USE_MOCK=false` dan `VITE_API_BASE_URL` ke URL API di platform deploy.


# MindSpace

Layanan informasi kesehatan mental & reservasi konsultasi psikolog. Asesmen awal, cari psikolog, reservasi, mood tracker, dan artikel edukasi.

> **Catatan penting:** Asesmen **bukan alat diagnosis** dan tidak boleh diklaim menghasilkan diagnosis psikologis. Hasilnya hanya gambaran awal.

## Tech Stack (MVP vanilla)

| Bagian | Teknologi |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (vanilla) |
| Backend | Node.js + Express.js |
| Database | MySQL (MariaDB) via `mysql2` |
| Email | Nodemailer + SMTP |
| Auth | JWT + bcryptjs |

## Struktur

```
frontend/   # halaman statis (HTML/CSS/JS)
backend/    # Express API
database/   # schema.sql + seed.sql
Docs/       # brief, roadmap, user stories, ERD, dokumentasi fase
```

## Cara Menjalankan

1. **Database** — pastikan MySQL/MariaDB (XAMPP) aktif. Buat database & isi seed:
   ```bash
   mysql -u root < database/schema.sql
   mysql -u root < database/seed.sql
   ```
   (Jika `mysql` tidak ada di PATH, pakai `C:\xampp\mysql\bin\mysql.exe`.)

2. **Backend**:
   ```bash
   cd backend
   npm install
   cp .env.example .env    # isi SMTP bila perlu
   npm run dev             # http://localhost:5000
   ```
   Cek: `GET http://localhost:5000/api/health` → `{"status":"ok","database":"terhubung"}`.

3. **Frontend**:
   ```bash
   cd frontend
   npx http-server -p 8080   # atau buka index.html
   ```
   Buka `http://localhost:8080`.

## Akun Demo (seed)

| Role | Email | Password |
|---|---|---|
| User | `user@demo.com` | `user12345` |
| Psikolog | `rina@mindspace.id` | `psikolog123` |
| Admin | `admin@mindspace.id` | `admin12345` |

## Endpoint Utama

| Method | Path | Akses |
|---|---|---|
| POST | `/api/auth/register` | public |
| POST | `/api/auth/login` | public |
| GET | `/api/auth/me` | user |
| GET | `/api/assessment/questions` | user |
| POST | `/api/assessment/attempts` | user |
| GET | `/api/psychologists` | user |
| GET | `/api/reservations/schedules` | user |
| POST | `/api/reservations` | user |
| GET | `/api/articles` | public |
| GET | `/api/admin/stats` | admin |

## Dokumentasi

Lihat `Docs/` untuk brief & roadmap, user stories, user flow, ERD, dan progres per fase (`Docs/fase-progres.md`).

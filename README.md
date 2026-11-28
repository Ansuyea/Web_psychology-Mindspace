# MindSpace

Layanan informasi kesehatan mental & reservasi konsultasi psikolog. Asesmen awal, cari psikolog, reservasi, mood tracker, dan artikel edukasi.

> **Catatan penting:** Asesmen **bukan alat diagnosis** dan tidak boleh diklaim menghasilkan diagnosis psikologis. Hasilnya hanya gambaran awal untuk keperluan konsultasi.

## Tech Stack (MVP vanilla)

| Bagian | Teknologi |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (vanilla) |
| Backend | Node.js + Express.js |
| Database | MySQL |
| Email | Nodemailer + SMTP |
| Auth | JWT + bcryptjs |

## Fitur

- **Landing page** — penjelasan layanan & cara kerja, navigasi login/register.
- **Registrasi & login** — validasi frontend+backend, password di-hash, JWT token, role-based access control (user / psikolog / admin).
- **Asesmen awal** — 20 pertanyaan (5 bagian), penanganan jawaban dilewati/belum tahu/tidak yakin, ringkasan netral tanpa klaim diagnosis.
- **Cari psikolog** — daftar psikolog dengan area layanan, personalisasi sesuai hasil asesmen (jika diketahui) atau daftar umum.
- **Reservasi** — pilih slot tersedia, cegah double booking (backend transaksi + `UNIQUE schedule_id`), pembatalan, riwayat reservasi.
- **Ringkasan asesmen di dashboard psikolog** — psikolog dapat melihat ringkasan asesmen klien yang melakukan reservasi dengannya (`client_id` + `summary_text` per reservasi).
- **Mood tracking** — catat suasana hati harian (skala 5) + catatan opsional, riwayat mood.
- **Artikel** — daftar, kategori, detail, pencarian; CRUD admin; link web eksternal.
- **Email** — konfirmasi pembuatan & pembatalan reservasi (tanpa detail asesmen sensitif), fallback aman jika SMTP belum dikonfigurasi.
- **Admin** — statistik, manajemen psikolog, area layanan, jadwal, reset password, artikel.

## Struktur

```
mindspace/
├── frontend/         
│   ├── index.html    
│   ├── pages/       
│   ├── css/          
│   └── js/           
├── backend/          
│   ├── app.js, server.js
│   ├── config/database.js
│   ├── controllers/
│   ├── routes/
│   ├── middleware/   
│   ├── services/     
│   └── validators/   
├── database/        
├── Docs/              
├── .env.      
├── .gitignore
└── README.md
```
## Tampilan
### Landing Page
<img width="1258" height="554" alt="image" src="https://github.com/user-attachments/assets/dd06e509-8e45-4080-a2a3-57b1e44e6ea6" />
<img width="1238" height="588" alt="image" src="https://github.com/user-attachments/assets/f73cad93-c0e7-411a-b6bf-dc1d3825233e" />
<img width="1249" height="582" alt="image" src="https://github.com/user-attachments/assets/2294675d-792a-4f5c-acce-0cb698a7d4e5" />

### Register
<img width="1261" height="593" alt="image" src="https://github.com/user-attachments/assets/0735a9d6-fb2c-4fc5-9e03-746960b7f683" />

### Login 
<img width="1279" height="597" alt="image" src="https://github.com/user-attachments/assets/613f0dd6-0cea-4b56-9649-246c2343dcc9" />

### Dashboard user 
<img width="1279" height="592" alt="image" src="https://github.com/user-attachments/assets/72e5e176-08d1-4ecc-8657-71b5378b723d" />

### Menu Mood Tracking
<img width="1022" height="571" alt="image" src="https://github.com/user-attachments/assets/fe7b61f3-f41b-4099-b273-9cbc0a31dec5" />

### Menu Reservasi
<img width="1008" height="585" alt="image" src="https://github.com/user-attachments/assets/743f91b4-cadc-4d2e-a16e-53f419db579a" />

### Skrining awal
<img width="1271" height="592" alt="image" src="https://github.com/user-attachments/assets/6c36f6ce-7bf1-4033-b88b-b75048914593" />
<img width="865" height="592" alt="image" src="https://github.com/user-attachments/assets/da0d093c-369f-4cff-a120-e6a2aaffccf0" />

### Profile
<img width="1017" height="583" alt="image" src="https://github.com/user-attachments/assets/8df4f00b-21cd-49ff-9eca-0fd98ca0f3af" />

### Menu Artikel
<img width="1255" height="581" alt="image" src="https://github.com/user-attachments/assets/bc6269ed-c219-4ba7-ba85-240102e0206f" />

### Layanan Tes
<img width="1279" height="591" alt="image" src="https://github.com/user-attachments/assets/14e4e67d-2ddd-4308-a0db-648ae53fdb6a" />

### Dashboard Psikolog
<img width="1253" height="592" alt="image" src="https://github.com/user-attachments/assets/06f80055-bca6-4006-8d27-14752085af82" />

### Dashboard Admin 
<img width="1269" height="591" alt="image" src="https://github.com/user-attachments/assets/4d2b2bda-b3d8-46ef-a3ce-5fd7bb3c85f3" />


## Cara Menjalankan

1. **Database** —  Buat database & isi seed:
   ```powershell
   mysql -u root < database/schema.sql
   mysql -u root < database/seed.sql
   ```
   (Jika `mysql` tidak ada di PATH, pakai `C:\xampp\mysql\bin\mysql.exe`.)

2. **Backend**:
   ```powershell
   cd backend
   npm install
   cp .env.example .env    # isi SMTP bila perlu email aktif
   npm run dev             # http://localhost:5000
   ```
   Cek: `GET http://localhost:5000/api/health` → `{"status":"ok","database":"terhubung"}`.

3. **Frontend**:
   ```powershell
   cd frontend
   npx http-server -p 8080   # atau buka index.html langsung via browser
   ```
   Buka `http://localhost:8080`.

## Akun Demo (seed)

| Role | Email | Password |
|---|---|---|
| User | `user@demo.com` | `user12345` |
| Psikolog | `rina@mindspace.id` | `psikolog123` |
| Admin | `admin@mindspace.id` | `admin12345` |

## Endpoint Utama

| Method | Path | Akses | Keterangan |
|---|---|---|---|
| POST | `/api/auth/register` | public | Daftar akun |
| POST | `/api/auth/login` | public | Masuk |
| GET | `/api/auth/me` | login | Data user login |
| PUT | `/api/auth/me` | login | Update profil |
| GET | `/api/assessment/questions` | login | Ambil pertanyaan asesmen |
| POST | `/api/assessment/attempts` | login | Simpan jawaban asesmen |
| GET | `/api/assessment/attempts` | login | Riwayat asesmen milik user |
| GET | `/api/psychologists` | login | Daftar psikolog (+personalisasi) |
| GET | `/api/psychologists/categories` | login | Kategori asesmen |
| GET | `/api/psychologists/me/reservations` | login (psikolog) | Reservasi ditugaskan + ringkasan asesmen klien |
| GET | `/api/psychologists/:id/schedules` | login | Jadwal per psikolog |
| POST/PUT/DELETE | `/api/psychologists/schedules` | login (psikolog/admin) | Kelola jadwal |
| GET | `/api/reservations/schedules` | login | Slot jadwal tersedia |
| POST | `/api/reservations` | login | Buat reservasi |
| GET | `/api/reservations` | login | Riwayat reservasi user |
| PATCH | `/api/reservations/:id/cancel` | login | Batalkan reservasi |
| GET | `/api/mood` | login | Riwayat mood |
| POST | `/api/mood` | login | Simpan mood hari ini |
| GET | `/api/articles` | public | Daftar artikel |
| GET | `/api/articles/categories` | public | Kategori artikel |
| GET | `/api/articles/:id` | public | Detail artikel |
| POST/PUT/DELETE | `/api/articles` | admin | CRUD artikel |
| GET | `/api/admin/stats` | admin | Statistik dasar |
| POST/PUT/DELETE | `/api/admin/psychologists` | admin | Manajemen psikolog |
| POST/PUT/DELETE | `/api/admin/service-areas` | admin | Manajemen area layanan |
| POST/PUT/DELETE | `/api/admin/schedules` | admin | Manajemen jadwal |
| POST | `/api/admin/reset-password/:userId` | admin | Reset password user |

## Keamanan & Privasi

- Password di-hash dengan `bcryptjs`, token JWT disimpan di `localStorage`.
- Semua endpoint sensitif dilindungi `authMiddleware` + `roleMiddleware` di backend (bukan hanya disembunyikan di frontend).
- Query pakai parameterized statement (`mysql2`) untuk mencegah SQL injection.
- Detail jawaban asesmen **tidak** dikirim via email; hanya nama psikolog, tanggal, jam, status reservasi.
- Ringkasan asesmen hanya bisa dilihat psikolog yang menerima reservasi dari user tersebut.
- Rahasia disimpan di `.env` (JWT_SECRET, DB password, SMTP) — `.env` sudah di `.gitignore`, **jangan commit ke GitHub**.

## Dokumentasi

Lihat `Docs/` untuk brief & roadmap, user stories, user flow, ERD, dan progres per fase (`Docs/fase-progres.md`).

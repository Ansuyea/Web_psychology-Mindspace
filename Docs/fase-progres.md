# MindSpace — Dokumentasi Progres & Materi Fase

> File ini dibuat untuk mendokumentasikan setiap fase yang sudah dikerjakan beserta penjelasan materi terkait. Diperbarui setiap kali satu fase selesai.

---

## Fase 0 — Analisis & Perencanaan ✅

**Status:** Selesai.

### Apa yang dikerjakan
Dokumen perencanaan sebelum menulis kode. Menjabarkan kebutuhan dari *MindSpace Brief & Roadmap.md* menjadi bentuk yang siap dieksekusi.

### File yang dihasilkan
| File | Isi |
|---|---|
| `docs/user-stories.md` | User stories + acceptance criteria per aktor (user, psikolog, admin) |
| `docs/user-flow.md` | Alur pengguna dalam diagram Mermaid |
| `docs/erd.md` | Rancangan ERD & relasi tabel + constraint |

### Materi yang dipelajari
- **User story** — deskripsi singkat kebutuhan dari sudut pandang pengguna, format: "Sebagai … saya ingin … agar …".
- **Acceptance criteria** — daftar kondisi yang harus terpenuhi agar story dianggap selesai.
- **User flow** — representasi visual alur langkah pengguna memakai aplikasi.
- **ERD (Entity Relationship Diagram)** — diagram relasi antar tabel di database.
- **Actor** — peran yang berinteraksi dengan sistem (via, psikolog, admin).
- **RBAC (Role-Based Access Control)** — pembatasan akses berdasarkan peran (role).

---

## Fase 1 — Persiapan Project & Frontend Dasar ✅

**Status:** Selesai.

### Apa yang dikerjakan
Struktur frontend statis yang dapat dinavigasi, mengikuti tema desain brief (ungu tua #907c95, ungu muda #bfb0c3, kuning pastel #F7F1B2, putih; font Poppins; tanpa kotak/kaku).

### File yang dihasilkan
```
frontend/
├── index.html                 # landing page
├── pages/
│   ├── login.html             # form masuk
│   ├── register.html          # form daftar
│   ├── psychologists.html     # daftar psikolog (data dummy)
│   └── articles.html          # daftar artikel + pencarian (data dummy)
├── css/
│   ├── style.css              # tema global
│   ├── auth.css               # gaya halaman auth
│   └── list.css               # gaya daftar psikolog/artikel
├── js/
│   ├── main.js                # navbar mobile
│   ├── auth.js                # validasi form login/register
│   ├── psychologists.js       # render dummy psikolog
│   └── articles.js            # render + pencarian artikel
└── assets/icons/favicon.svg
```

### Materi yang dipelajari
- **HTML5** — struktur halaman web (semantik: nav, header, section, footer).
- **CSS3** — styling, layout dengan grid/flex, responsive (media query).
- **Vanilla JavaScript** — interaksi (event listener), validasi form frontend.
- **Pola desain tema** — penggunaan CSS variables (:root), tipografi Google Fonts, kontras warna.

### Verifikasi
Semua halaman & aset diakses via server statis → status 200.

---

## Fase 2 — Database & Backend Dasar ✅

**Status:** Selesai.

### Apa yang dikerjakan
Fondasi backend dan database: schema + seed database `mindspace_db`, inisialisasi Node/Express, koneksi MySQL, endpoint health check.

### File yang dihasilkan
```
backend/
├── package.json              # type module, scripts start/dev
├── .env / .env.example       # konfigurasi rahasia (port, DB)
├── app.js                    # setup Express, cors, json, mount routes
├── server.js                 # entry point, listening
├── config/database.js        # pool koneksi MySQL (mysql2)
└── routes/health.js          # GET /api/health

database/
├── schema.sql                # 15 tabel sesuai ERD
└── seed.sql                  # data dummy
```

### Materi yang dipelajari
- **Node.js & npm** — runtime JavaScript di server & manajer paket.
- **Express.js** — framework HTTP: routing, middleware, request/response.
- **REST API** — pola komunikasi HTTP (GET / POST / dst.) antar frontend-backend.
- **MySQL & `mysql2`** — database relasional & driver koneksi dari Node.js.
- **Connection pool** — kumpulan koneksi DB yang dipakai ulang (efisien).
- **Environment variables (`.env`)** — menyimpan rahasia di luar source code; `dotenv` membacanya.
- **Schema & Seed** — SQL untuk membuat tabel; data dummy untuk pengembangan.
- **Checked sync vs async** — Node.js menggunakan promise/async-await untuk operasi DB.

### Verifikasi (aktual)
- MySQL (MariaDB) aktif di port 3306.
- Schema & seed berhasil → 15 tabel terbuat di `mindspace_db`.
- `GET http://localhost:5000/api/health` → `{"status":"ok","database":"terhubung"}`.

---

## Fase 3 — Authentication & Role ✅

**Status:** Selesai.

### Apa yang dikerjakan
API autentikasi (register, login, logout, me) dengan **hashing password** (`bcryptjs`) dan **token JWT**, plus middleware otorisasi berbasis role (RBAC).

### File yang dihasilkan
```
backend/
├── middleware/auth.js        # verifikasi JWT → req.user
├── middleware/role.js        # batasi role tertentu
├── validators/authValidator.js # validasi input register/login
├── controllers/authController.js # register, login, logout, me
├── routes/auth.js            # POST /auth/register|login|logout, GET /auth/me
└── routes/admin.js           # contoh endpoint admin (GET /admin/stats)
```

### Materi yang dipelajari
- **Hashing password** — mengubah password jadi teks acak; `bcryptjs.hash` & `bcrypt.compare`.
- **JWT (JSON Web Token)** — token bertanda tangan berisi klaim (id, role) yang diterbitkan saat login.
- **Middleware** — fungsi Express di antara request & controller; dipakai untuk autentikasi & otorisasi.
- **RBAC** — proteksi endpoint per role (mis. `roleMiddleware('admin')`).
- **Validasi backend** — validasi di server (bukan hanya frontend).

### Alur API
```
POST /api/auth/register → validasi → hash → simpan → 201 + token
POST /api/auth/login    → cek user + bcrypt.compare → token → 200
GET  /api/auth/me      → authMiddleware → data user → 200
POST /api/auth/logout   → authMiddleware → 200
GET  /api/admin/stats   → authMiddleware + roleMiddleware('admin') → 200/403
```

### Verifikasi (aktual)
- Register user baru → **201** + token.
- Login benar → **200** + token; password salah → **401**.
- `/me` dengan token → **200**; tanpa token → **401**.
- `/admin/stats` dengan role user → **403**; dengan role admin → **200**.
- Seed diperbarui dengan hash nyata (password demo: user@demo.com/user12345, rina@mindspace.id/psikolog123, admin@mindspace.id/admin12345).

---

## Fase 4 — Assessment Awal ✅

**Status:** Selesai.

### Apa yang dikerjakan
Asesmen awal berbasis **20 pertanyaan nyata** dari `Docs/pertanyaan.md` (5 bagian A–E), sesuai format jawaban yang ditentukan, plus API backend, ringkasan netral, dan halaman frontend untuk mengisi asesmen.

### Format jawaban per bagian (acuan: pertanyaan.md)
| Bagian | Pertanyaan | Format |
|---|---|---|
| A. Kondisi Emosional | 1–6 | Pilihan (Q1 skala perasaan; Q2–6 skala frekuensi) |
| B. Kondisi Psikologis | 7–12 | Setuju / Netral / Tidak Setuju |
| C. Permasalahan | 13–16 | Q13 pilihan + "Masalah lainnya" (mengetik manual) + "Tidak menjawab" → kategori umum; Q14–16 pilihan |
| D. Riwayat Konsultasi | 17–19 | Ya / Tidak |
| E. Harapan Konsultasi | 20 | Pilihan + "Lainnya" (pesan manual) |

### File yang dihasilkan
```
database/
├── schema.sql   # + kolom has_free_text di tabel questions
└── seed.sql     # 20 pertanyaan + opsi sesuai pertanyaan.md

backend/
├── controllers/assessmentController.js  # getQuestions, submitAttempt, getMyAttempts
└── routes/assessment.js                 # GET /questions, POST /attempts, GET /attempts

frontend/
├── pages/assessment.html
├── css/assessment.css
├── js/api.js        # helper API + token (localStorage)
└── js/assessment.js # render pertanyaan, validasi, kirim, tampilkan ringkasan
```

### Materi yang dipelajari
- **REST endpoint asesmen** — GET pertanyaan, POST jawaban, GET riwayat.
- **Status jawaban** — `answered/skipped/unsure/prefer_not_to_say`.
- **Free text** — pertanyaan dengan `has_free_text` mengizinkan mengetik manual ("Masalah lainnya", "Lainnya").
- **Transaksi DB** — simpan attempt + jawaban + ringkasan secara atomik (commit/rollback).
- **Aturan ringkasan** — identifikasi berbasis **Q13** (permasalahan utama); "Tidak menjawab" & "Masalah lainnya" → umum; jika teridentifikasi → bahasa hati-hati tanpa klaim diagnosis.
- **Frontend render dinamis** — merender pertanyaan dari API sesuai format & tipe jawabannya.

### Verifikasi (aktual)
- GET /questions → 200, 20 pertanyaan; `hasFreeText` benar untuk Q13 & Q20.
- Attempt Q13 "Masalah keluarga" → ringkasan spesifik "berkaitan dengan keluarga", `isGeneral:false`.
- Attempt Q13 "Masalah pekerjaan" → ringkasan spesifik "pekerjaan".
- Attempt Q13 "Tidak menjawab" / "Masalah lainnya" → "Kebutuhan konsultasi umum / belum teridentifikasi", `isGeneral:true`.
- Halaman assessment.html + assessment.js + api.js → 200, sintaks JS valid.

### Lanjutan: Frontend Login/Register terhubung API ✅
- `js/auth.js` → mengganti `alert` dengan `apiFetch` ke `/auth/login` & `/auth/register`; simpan token & user via `setAuth` (localStorage); redirect setelah sukses; tampilkan error API di form.
- `js/guard.js` (baru) → redirect ke login bila membuka halaman yang butuh auth tanpa token; dipasang di `assessment.html`.
- `login.html`/`register.html` → memuat `api.js` sebelum `auth.js`.
- Verifikasi: login API user demo → 200 + token; halaman login/register/assessment & JS → 200; sintaks valid.

---

## Fase 5 — Personalisasi Psikolog ✅

**Status:** Selesai.

### Apa yang dikerjakan
API & frontend daftar psikolog dengan **personalisasi**: bila kategori asesmen teridentifikasi, psikolog dengan area layanan relevan ditandai; bila umum, daftar tampil lengkap. Rekomendasi bersifat informatif.

### File yang dihasilkan
```
backend/
├── controllers/psychologistController.js  # getPsychologists, getCategories
└── routes/psychologists.js                # GET /psychologists (?category_id), GET /psychologists/categories

frontend/
├── js/psychologists.js  # memakai API (dummy dihapus), menandai "Relevan"
├── js/guard.js          # dipasang di psychologists.html
└── pages/psychologists.html
```

### Materi yang dipelajari
- **JOIN SQL** — menggabungkan `psychologists` + `psychologist_service_areas` + `service_areas`; `GROUP_CONCAT` untuk mengumpulkan area.
- **Many-to-many** — relasi psikolog ↔ area layanan.
- **Query parameter** — `?category_id` untuk filter/menandai relevansi.
- **Alias kategori→area** — kategori asesmen dan area layanan adalah entitas berbeda; dipetakan (mis. "Percintaan"→"Hubungan", "Pendidikan"→"Akademik").
- **Frontend fetch dinamis** — mengambil data nyata dari API.

### Verifikasi (aktual)
- `GET /api/psychologists` → 200, menampilkan 2 psikolog + area mereka.
- Filter `category_id=1` (Keluarga) → tak ada yang relevan (belum ada psikolog area Keluarga di seed) — perilaku benar.
- Filter `category_id=5` (Pekerjaan) → Andi relevan; Rina tidak.
- Filter `category_id=7` (Lainnya → Konsultasi umum) → keduanya relevan.
- Frontend psychologists.html + JS → 200.
- Perbaikan: pencocokan relevansi di-resolve dari id kategori asesmen ke id area layanan (bukan dibandingkan langsung).

---

## Revisi Alur & Halaman (Dashboard Hub) ✅

**Status:** Diterapkan. Perubahan alur per halaman.

### Alur baru
```
Landing (index.html) — penjelasan web + tombol [Masuk] [Daftar]
   → Login sukses → Dashboard (dashboard.html)
Dashboard:
   • Mood tracker
   • Kanan atas: Profil + Keluar
   • 3 menu: Reservasi, Artikel, Layanan Tes
Profil (profile.html): data diri + riwayat asesmen
Menu Layanan Tes (quiz.html): placeholder "Segera hadir" (menyusul)
Menu Reservasi (reservation.html): placeholder "Perlu asesmen awal" (Fase 6)
```

### Perubahan file
```
frontend/
├── index.html            # hero: tombol Masuk/Daftar (bukan asesmen), teks penjelasan
├── pages/dashboard.html  # baru — hub: mood tracker, menu, profil, logout
├── pages/profile.html     # baru — data diri + riwayat
├── pages/quiz.html        # baru — placeholder layanan tes
├── pages/reservation.html # baru — placeholder reservasi (butuh asesmen)
├── css/dashboard.css      # baru — styling mood & tile
├── css/profile.css        # baru — styling profil
└── js/dashboard.js        # baru — render mood + logout
    js/profile.js          # baru — data diri + riwayat + logout
    js/auth.js             # redirect setelah login → dashboard (bukan assessment)
```

### Catatan
- `api.js` mengelola token di localStorage; `guard.js` melindungi halaman yang butuh login.
- Mood tracker kini di dashboard (dashboard.js) memakai localStorage `mindspace_moods`.
- Halaman reservasi & layanan tes masih placeholder; akan diisi pada Fase 6 dan seterusnya.

---

## Fase 6 — Jadwal & Reservasi ✅

**Status:** Selesai.

### Apa yang dikerjakan
Alur reservasi nyata: jadwal/slot psikolog, user memilih slot tersedia, membuat reservasi, melihat riwayat, membatalkan, serta mencegah double booking. Halaman `reservation.html` sebelumnya placeholder kini fungsional dengan gerbang asesmen.

### File yang dihasilkan
```
database/seed.sql — + data schedules (tanggal relatif)

backend/
├── controllers/reservationController.js  # getSchedules, createReservation, getMyReservations, cancelReservation
└── routes/reservations.js                # GET /schedules, POST /, GET /, PATCH /:id/cancel

frontend/
├── pages/reservation.html  # ditulis ulang
├── css/reservation.css     # baru
└── js/reservation.js       # baru
```

### Materi yang dipelajari
- **CRUD jadwal** — tabel `schedules` (psychologist_id, date, start_time, end_time, status).
- **Validasi slot di backend** — hanya slot `available` yang bisa dipesan; `SELECT ... FOR UPDATE` + transaksi.
- **Mencegah double booking** — kombinasi `UNIQUE(reservations.schedule_id)` + transaksi (rollback saat konflik).- **Transaksi DB** — `beginTransaction`/`commit`/`rollback`.
- **Gerbang asesmen** — `reservation.js` memanggil `GET /assessment/attempts`; jika belum ada attempt → tampilkan ajakan asesmen.

### Verifikasi (aktual)
- `GET /schedules?psychologist_id=1` → 200, 3 slot tersedia.
- `POST /reservations {scheduleId:1}` → 201 + reservationId.
- Double booking slot sama → **409** (ditolak).
- `GET /reservations` → riwayat tampil dengan nama psikolog & jadwal.
- `PATCH /reservations/1/cancel` → 200; slot kembali available.
- Perbaikan bug: `const [result]` (bukan `const [, result]`) agar `result.insertId` terbaca.
- Frontend reservation.html/css/js → 200, sintaks valid.

---

## Fase 7 — Email Notifikasi & Artikel ✅

**Status:** Selesai.

### Apa yang dikerjakan
- **Email:** layanan Nodemailer + template email konfirmasi/pembaruan reservasi (tanpa detail asesmen sensitif), terintegrasi ke pembuatan & pembatalan reservasi secara async & aman.
- **Artikel:** API list/kategori/detail + CRUD admin, dan frontend `articles.html` memakai API (dummy dihapus) + halaman `article-detail.html`.

### File yang dihasilkan
```
backend/
├── services/emailService.js   # transporter SMTP + sendMail + buildReservationEmail (fallback aman)
├── controllers/articleController.js
├── routes/articles.js          # GET public; POST/PUT/DELETE (admin)
└── controllers/reservationController.js  # + notifyReservation (async) saat create/cancel

frontend/
├── js/articles.js         # memakai API (search, kategori, tanggal)
├── js/article-detail.js    # baru
├── pages/article-detail.html
```

### Materi yang dipelajari
- **Nodemailer** — kirim email via SMTP; transporter dari environment variables.
- **Template email** — membangun konten text/html; hanya info non-sensitif (nama psikolog, tanggal, jam, status).
- **Async & aman** — pengiriman email tidak memblokir respons; bila gagal, dicatat (`console.error`) tanpa mengganggu data reservasi.
- **Fallback SMTP** — bila `SMTP_HOST` belum diisi, email dilewati namun dicatat (mencegah error saat dev).
- **CRUD artikel** — endpoint admin + endpoint public.
- **Frontend fetch** — daftar/detail artikel dari API; pencarian via query `?q=` di server.

### Verifikasi (aktual)
- `GET /api/articles` → 200 (3 artikel + kategori).
- `GET /api/articles/categories`, `GET /api/articles/1` → 200.
- Admin: `POST /articles` → 201; `PUT /articles/1` → 200; `DELETE /articles/4` → 200.
- Reservasi tetap berfungsi (email `async` tidak mengganggu; bila SMTP belum dikonfigurasi, hanya dicatat).
- Frontend articles & article-detail → 200; sintaks valid.
- Catatan: isi `SMTP_HOST/USER/PASS` di `.env` agar email benar-benar terkirim (mis. Gmail app password / Mailtrap).

## Fase 7 — Revisi Artikel: Link Web Eksternal ✅

**Status:** Diterapkan. Menu artikel kini hanya menyimpan & menampilkan **link web eksternal**, bukan konten sendiri.

### Perubahan
- `schema.sql` — tabel `articles` mengganti kolom `content` dengan `url VARCHAR(500) NOT NULL` + `source_name VARCHAR(150)`.
- `seed.sql` — artikel diisi URL eksternal (Verywell Mind, Sleep Foundation) + nama sumber.
- `articleController.js` — list/detail mengembalikan `url` & `source_name`; pencarian kini memakai `title/source_name/author`; CRUD admin menerima `url`/`sourceName`.
- `frontend/js/articles.js` — kartu artikel menampilkan sumber & tombol "Baca di <sumber>" yang membuka link eksternal (`target="_blank"`, `rel="noopener noreferrer"`).

### Verifikasi (aktual)
- `GET /api/articles` → 200, tiap artikel punya `url` & `source_name`.
- `GET /api/articles/1` → 200.
- Pencarian `?q=verywell` → mengembalikan artikel dengan source_name "Verywell Mind".
- Frontend articles.html & articles.js → 200; sintaks valid.
- Catatan: `article-detail.html` lama tidak lagi diperlukan (kartu membuka link langsung).

---

## Fase 8 — Dashboard, Integrasi & Pengujian ✅

**Status:** Selesai.

### Apa yang dikerjakan
- Backend: dashboard admin (`GET /admin/stats` data nyata) & dashboard psikolog (`GET /psychologists/me/reservations`).
- Frontend: dashboard user diperkaya (asesmen terakhir + reservasi mendatang); halaman `psychologist-dashboard.html` & `admin-dashboard.html`; redirect login berdasarkan role.
- Perapian akhir: hapus `article-detail.html`/`article-detail.js` (tak terpakai setelah artikel menjadi link eksternal); tambah `README.md`; verifikasi link antar halaman & semua halaman dapat diakses.

### Materi yang dipelajari
- **Dashboard per role** — halaman berbeda untuk user/psikolog/admin; `auth.js` redirect berdasarkan `user.role`.
- **Aggregasi SQL** — `COUNT(*)` untuk statistik admin; perbaikan bug `rows[0].total`.
- **Integrasi async frontend** — `Promise.all` untuk memuat beberapa sumber data sekaligus.

### Bug yang diperbaiki
1. `adminController.js` — `pool.query()` mengembalikan `[rows, fields]`; sebelumnya `users.total` → `undefined` (stats kosong). Diperbaiki dengan `rows[0].total`.
2. `admin-dashboard.js` — CSS `color:#var(--yellow)` (invalid) → `color:var(--yellow)`.

### Verifikasi Pengujian Menyeluruh
- Sintaks semua file backend & frontend: **lolos** (node --check).
- Registrasi user baru → 201; login → OK.
- Asesmen submit → 201, ringkasan teridentifikasi.
- Reservasi: create → 201, double booking → 409 (ditolak), cancel → 200.
- RBAC: user akses admin stats → 403; admin → 200 (stats nyata).
- Psikolog me/reservations → 200.
- Semua 12 halaman frontend → 200.
- Tidak ada link antar-halaman yang rusak.
- `README.md` ditambahkan (cara jalankan + akun demo).

---

---

## Fase 9 — Perbaikan User Flow & Navigasi (Refactoring) ✅

**Status:** Selesai.
**Acuan:** `Docs/perbaikan userflow.md` (FIX THE USER FLOW FIRST. REDESIGN THE UI LATER).

### Yang dikerjakan
- **Dashboard** kini punya 5 menu utama (Mood Tracking, Reservasi, Profil, Artikel, Layanan Tes). Mood tracker inline dipindah ke halaman khusus.
- **Halaman Mood Tracking baru** (`pages/mood.html` + `js/mood.js`): catat mood (5 skala) + catatan opsional, tersimpan di localStorage (1/hari, dapat diperbarui), menampilkan riwayat mood.
- **Edit profil:** endpoint baru `PUT /auth/me` (ubah nama, ganti password dengan verifikasi password lama) + form edit di halaman profil.
- **Profil diperkaya:** menampilkan riwayat mood, riwayat skrining, dan riwayat reservasi.
- **Alur skrining → psikolog → jadwal nyambung:** tombol "Lihat Jadwal" di halaman psikolog kini menuju `reservation.html?psychologist_id=...`; halaman reservasi membaca parameter tersebut untuk menandai psikolog terpilih otomatis dan langsung menampilkan jadwal.
- **Placeholder Layanan Tes:** 3 kategori (MBTI, Kecerdasan, Tingkat Stres) + keterangan "dalam pengembangan"; halaman kini dilindungi login.
- **Proteksi halaman internal** (guard.js) untuk semua halaman yang memerlukan autentikasi.

### Verifikasi
- Syntax JS backend & frontend lolos `node --check`.
- Tidak ada referensi elemen DOM yang terputus.
- Backend/database/API lama dipertahankan; tanpa redesign UI.

---

## Fase 10 — Pekerjaan yang Belum Dikerjakan (Open Items)

**Status:** Belum dikerjakan / sebagian. Daftar sisa pekerjaan dari user stories & roadmap untuk fase berikutnya.

### Backend & Database
- [ ] **Mood tracking ke backend:** tabel `mood_logs` di database belum terpakai. Saat ini mood hanya tersimpan di localStorage browser dan tidak terintegrasi dengan API. Belum ada endpoint CRUD mood.
- [x] **Grafik tren mood:** sudah ada grafik batang tren mood 7/30 hari di halaman mood. Detail di Fase 12.
- [ ] **Email notifikasi:** kode Nodemailer sudah terpasang, tetapi `SMTP_HOST=smtp.example.com` (placeholder) sehingga email tidak benar-benar terkirim. Perlu isi kredensial SMTP asli di `.env`. (Akan aktif setelah `.env` diisi.)

### Psikolog
- [x] **Ringkasan asesmen klien (US-P03):** psikolog bisa melihat ringkasan asesmen klien yang melakukan reservasi dengan dirinya. Endpoint `GET /psychologists/me/reservations` menyertakan `client_id` + `summary_text` (ringkasan terbaru) per reservasi; isolasi via `WHERE r.psychologist_id = ?`. Dashboard psikolog menampilkan tombol "Lihat Skrining" per reservasi.
- [x] **Perbarui status konsultasi (US-P04):** endpoint `PATCH /api/reservations/:id/status` + tombol di dashboard psikolog. Detail di Fase 11.
- [ ] **Dashboard psikolog lebih lengkap:** saat ini hanya daftar reservasi; belum ada tampilan jadwal, detail reservasi, atau kontrol status.

### Admin
- [ ] **Manajemen Artikel (US-A05):** artikel hanya memuat **link web eksternal** dan diisi **manual oleh developer** (via seed/DB), bukan dikelola melalui UI pada saat runtime. Karena itu tidak ada halaman admin maupun UI CRUD artikel.
- [x] **Manajemen User & Role (US-A02):** CRUD akun & ubah role via halaman admin Akun. Detail di Fase 13.
- [ ] **Manajemen Psikolog & Area Layanan (US-A03):** belum ada CRUD psikolog dan penghubungan area layanan.
- [ ] **Manajemen Jadwal (US-A04):** belum ada CRUD jadwal/slot.
- [x] **Manajemen Asesmen (US-A06):** CRUD kategori, pertanyaan, dan pilihan jawaban via halaman admin Asesmen. Detail di Fase 15.
- [x] **Manajemen Reservasi (US-A07):** halaman admin reservasi (daftar semua + filter + ubah status). Detail di Fase 16.

### User
- [ ] **Detail artikel:** alur artikel saat ini membuka link eksternal langsung; belum ada halaman detail artikel internal.
- [x] **Detail psikolog:** halaman `psychologist-detail.html` (profil, area layanan, jadwal tersedia) + link dari daftar. Detail di Fase 17.

### Layanan Tes
- [ ] **Sistem pengerjaan & perhitungan tes:** halaman Layanan Tes masih placeholder; MBTI, tes kecerdasan, dan tes tingkat stres belum diimplementasikan.

---

## Fase 11 — Update Status Reservasi (US-P04) ✅

**Status:** Selesai.

### Apa yang dikerjakan
Pskikolog pemilik reservasi (atau admin) kini dapat **mengubah status konsultasi** reservasi (mis. `pending -> confirmed -> completed`), dengan validasi transisi status dan proteksi hak akses di backend. Slot jadwal otomatis kembali `available` saat reservasi dibatalkan melalui alur ini. Email notifikasi dikirim saat status berubah.

### Fitur & Alur
```
PATCH /api/reservations/:id/status  {status: "confirmed"}
  → authMiddleware (login) → controller:
      • cek reservasi ada (404)
      • otorisasi: admin ATAU psikolog pemilik (403 jika bukan)
      • validasi status valid (400) + transisi diizinkan (400)
      • update status; jika "cancelled" → schedules.status = 'available'
      • kirim email notifikasi (async, aman)
```

### Transisi Status yang Diizinkan
| Status awal | Dapat diubah menjadi |
|---|---|
| `pending` | `confirmed`, `completed`, `cancelled` |
| `confirmed` | `completed`, `cancelled` |
| `completed` | – (terminal) |
| `cancelled` | – (terminal) |

### File yang diubah/dihasilkan
- `backend/controllers/reservationController.js` — controller `updateReservationStatus` + konstanta `STATUS_TRANSITIONS`; export diperbarui.
- `backend/routes/reservations.js` — route baru `PATCH /:id/status` (auth).
- `frontend/js/psychologist-dashboard.js` — tiap kartu reservasi menampilkan tombol ubah status sesuai transisi yang diizinkan; logika render di-refactor ke fungsi `renderReservations` (menghilangkan duplikasi); event handler baru untuk tombol `.set-status`.

### Verifikasi (aktual, via PowerShell + API)
- Login psikolog `rina@mindspace.id` → fun.
- `pending -> confirmed` → 200; `confirmed -> completed` → 200.
- Status invalid `foo` → 400 `Status tidak valid.`
- Transisi invalid `completed -> confirmed` → 400 `Status tidak dapat diubah dari 'completed' menjadi 'confirmed'.`
- User biasa (bukan pemilik) mencoba ubah → 403 `Anda tidak berhak mengubah status reservasi ini.`
- `cancelled` → slot jadwal kembali `available` (terverifikasi via `GET /reservations/schedules`).
- Sintaks semua file backend & frontend lolos `node --check`.

---

## Fase 12 — Grafik Tren Mood ✅

**Status:** Selesai.

### Apa yang dikerjakan
Menambahkan **visualisasi tren suasana hati** di halaman Mood Tracking. Grafik batang (SVG, vanilla JS) menampilkan nilai mood 1–5 untuk rentang **7 atau 30 hari terakhir**. Hari tanpa catatan ditampilkan sebagai batang abu-abu. Grafik diperbarui otomatis setelah menyimpan mood.

### Fitur & Alur
```
halaman mood.html
  → GET /api/mood (ambil hingga 30 log terakhir)
  → renderTrend(): pilih rentang (7/30 hari) via tombol toggle
      • mapping tanggal lokal (localDayKey) → nilai mood per hari
      • gambar bar SVG: tinggi proporsional (nilai+1)/5
      • hari kosong → bar 'empty' abu-abu
      • tooltip (title) = emoji status + tanggal
  → simpan mood (POST /mood) → fetch ulang → render ulang grafik
```

### Penanganan Timezone (penting)
- API mengembalikan `logged_at` sebagai ISO UTC (mis. `2026-12-16T17:00:00.000Z` utk tanggal lokal 17 Des).
- Fungsi baru **`localDayKey()`** mengonversi ISO → tanggal lokal (`YYYY-MM-DD`).
- Tanpa konversi ini, deteksi "hari ini" & mapping grafik bergeser 1 hari.

### File yang diubah/dihasilkan
- `frontend/pages/mood.html` — kartu "Tren Mood" + toggle 7/30 hari.
- `frontend/css/style.css` — gaya `.trend-chart`, `.trend-toggle`, `.trend-legend`, `.bar`, `.bar-label`, `.bar-value`.
- `frontend/js/mood.js` — fungsi `moodBadge`, `renderTrend`, `refreshTrendButtons`, `localDayKey`; `renderMoodHistory` kini menerima data; init & `saveMood` memicu render ulang.

### Verifikasi (aktual)
- **API:** `GET /mood` → 12 log; `POST /mood` → upsert hari ini (200); nilai invalid (9) → 400 `Nilai mood harus antara 0-4.`
- **Mapping 7 hari:** 7 bar ter-generate, semua punya data (0 empty) setelah data uji diisi.
- **Mapping 30 hari:** 30 bar; hanya hari dengan catatan berisi (12 nilai non-null, semuanya dalam rentang 0–4).
- **Render SVG:** 7 elemen `<rect>`, legend & `aria-label` ada; dibuat dari data API sungguhan (mock DOM).
- **Sintaks:** `node --check` lolos. Timezone lokal `+07:00` dikonfirmasi konsisten dengan `logged_at` tersimpan.

---

## Fase 13 — Manajemen User & Role (US-A02) ✅

**Status:** Selesai.

### Apa yang dikerjakan
Admin kini dapat **mengelola akun pengguna**: melihat daftar, menambah akun baru, mengubah role (user / psikolog / admin), dan menghapus akun. Role diubah langsung dari dropdown di tiap kartu akun. Saat role diubah menjadi psikolog, profil `psychologists` dibuat otomatis; saat dipindah dari psikolog, profil dihapus.

### Endpoint baru (semua dilindungi `authMiddleware` + `roleMiddleware('admin')`)
| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/admin/users` | Daftar akun + flag `is_psychologist_profile` |
| POST | `/api/admin/users` | Buat akun (validasi + hash password + buat profil psikolog bila perlu) |
| PATCH | `/api/admin/users/:id/role` | Ubah role (sinkronkan profil psikolog) |
| DELETE | `/api/admin/users/:id` | Hapus akun |

### Proteksi
- Admin **tidak dapat** mengubah role / menghapus akun miliknya sendiri (400).
- Role tidak valid → 400; email duplikat → 409.
- RBAC: user non-admin akses `/admin/users` → 403.

### File yang diubah/dihasilkan
- `backend/controllers/userAdminController.js` — **baru**: `listUsers`, `createUser`, `updateUserRole`, `deleteUser`.
- `backend/routes/admin.js` — route `/admin/users` (+ `/:id/role`, `/:id`).
- `frontend/pages/admin-users.html` — **baru**: halaman kelola akun.
- `frontend/js/admin-users.js` — **baru**: render daftar, form tambah, dropdown role, hapus.
- `frontend/pages/admin-dashboard.html`, `admin-psychologists.html`, `admin-service-areas.html`, `admin-schedules.html` — tambah item nav "Akun".

### Verifikasi (aktual)
- `GET /admin/users` → 200, 14 akun + flag profil psikolog.
- `POST /admin/users` → 201 (akun `uji@tes.com`); email duplikat → 409.
- `PATCH /admin/users/:id/role` user→psychologist → profil `psychologists` dibuat (id 11); psychologist→user → profil dihapus; role invalid → 400.
- `DELETE /admin/users/:id` → 200, akun hilang dari DB.
- Proteksi diri: ubah role/hapus akun sendiri → 400.
- RBAC: user akses `/admin/users` → 403.
- Frontend (mock DOM): render daftar, event `change` → `PATCH /admin/users/:id/role`, tombol hapus tersedia; `node --check` lolos.

---

## Fase 15 — Manajemen Asesmen Admin (US-A06) ✅

**Status:** Selesai.

### Apa yang dikerjakan
Menambahkan **UI + backend admin untuk mengelola asesmen awal**: kategori, pertanyaan, dan pilihan jawaban. Tiga tab terpisah di satu halaman admin.

### Endpoint baru (semua dilindungi `authMiddleware` + `roleMiddleware('admin')`)
| Method | Path | Fungsi |
|---|---|---|
| GET/POST | `/api/admin/assessment/categories` | Daftar / buat kategori |
| PUT/DELETE | `/api/admin/assessment/categories/:id` | Ubah / hapus kategori |
| GET/POST | `/api/admin/assessment/questions` | Daftar / buat pertanyaan |
| PUT/DELETE | `/api/admin/assessment/questions/:id` | Ubah / hapus pertanyaan |
| GET/POST | `/api/admin/assessment/options` | Daftar (filter `?questionId`) / buat opsi |
| PUT/DELETE | `/api/admin/assessment/options/:id` | Ubah / hapus opsi |

### Catatan skema
- Menghapus kategori → `questions.category_id` menjadi `NULL` (`ON DELETE SET NULL`).
- Menghapus pertanyaan → opsi jawabannya ikut terhapus (`ON DELETE CASCADE`).

### File yang diubah/dihasilkan
- `backend/controllers/assessmentAdminController.js` — **baru**: CRUD kategori, pertanyaan, opsi.
- `backend/routes/admin.js` — route `/admin/assessment/*`.
- `frontend/pages/admin-assessment.html` — **baru**: halaman dengan 3 tab (Kategori / Pertanyaan / Pilihan Jawaban).
- `frontend/js/admin-assessment.js` — **baru**: render, form tambah/ubah per tab, pemilihan pertanyaan untuk opsi.
- `frontend/css/style.css` — gaya `.tab-row` / `.tab-btn`.
- `frontend/pages/admin-dashboard.html`, `admin-users.html`, `admin-psychologists.html`, `admin-service-areas.html`, `admin-schedules.html` — tambah item nav "Asesmen".

### Verifikasi (aktual)
- Kategori: `GET` → 7; `POST` → 201; `PUT` → 200; `DELETE` → 200.
- Pertanyaan: `POST` → 201; `PUT` → 200; `DELETE` → 200; opsi terkait cascade terhapus (0 tersisa).
- Opsi: `POST` (2 opsi) → 201; `GET ?questionId=` → 2 opsi; `PUT` → 200; `DELETE` → 200.
- RBAC: user non-admin `GET/POST /admin/assessment/*` → 403; tanpa auth → 401.
- Frontend (mock DOM): render daftar kategori & pertanyaan, dropdown kategori terisi, event pilih pertanyaan → `GET /admin/assessment/options?questionId=10`, daftar opsi + tombol ubah/hapus muncul; `node --check` lolos.

---

## Fase 16 — Manajemen Reservasi Admin (US-A07) ✅

**Status:** Selesai.

### Apa yang dikerjakan
Menambahkan **halaman admin untuk melihat & mengelola semua reservasi**. Sebelumnya admin hanya punya statistik; kini bisa melihat daftar lengkap reservasi (klien, psikolog, jadwal, status), memfilter berdasarkan status / pencarian, dan mengubah status konsultasi.

### Endpoint baru (semua dilindungi `authMiddleware` + `roleMiddleware('admin')`)
| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/admin/reservations` | Daftar semua reservasi (filter `?status=`, `?q=`) |
| PATCH | `/api/admin/reservations/:id/status` | Ubah status (reuse logika transisi dari Fase 11) |

### Catatan
- `updateReservationStatus` dari `reservationController.js` sudah mendukung admin (melompati cek psikolog pemilik) — di-reuse untuk route admin.
- Transisi status tetap tervalidasi (pending → confirmed/completed/cancelled, dst.); `cancelled` mengembalikan slot ke `available`.
- Endpoint `/api/admin/reservations` bersifat admin-only; psikolog tetap memakai `/api/psychologists/me/reservations` sendiri.

### File yang diubah/dihasilkan
- `backend/controllers/reservationAdminController.js` — **baru**: `listReservations` (JOIN klien + psikolog + jadwal, filter status/pencarian).
- `backend/routes/admin.js` — route `/admin/reservations` + `/:id/status`.
- `frontend/pages/admin-reservations.html` — **baru**: halaman kelola reservasi (daftar + filter + pencarian).
- `frontend/js/admin-reservations.js` — **baru**: render daftar, filter status/pencarian, tombol ubah status.
- `frontend/pages/admin-dashboard.html`, `admin-users.html`, `admin-psychologists.html`, `admin-service-areas.html`, `admin-schedules.html`, `admin-assessment.html` — tambah item nav "Reservasi".

### Verifikasi (aktual)
- `GET /admin/reservations` → 200 (2 reservasi); `?status=pending` → filter; `?q=rina` → cocok nama psikolog.
- Admin `PATCH /admin/reservations/5/status` pending→confirmed→completed → 200; transisi invalid completed→confirmed → 400.
- RBAC: user non-admin `GET` → 403; tanpa auth → 401; psikolog akses `/admin/*` → 403.
- Frontend (mock DOM): render daftar 2 reservasi + badge status + tombol ubah; klik ubah → `PATCH /admin/reservations/5/status` dengan `{status:"confirmed"}`; `node --check` lolos.

---

## Fase 17 — Detail Profil Psikolog ✅

**Status:** Selesai.

### Apa yang dikerjakan
Menambahkan **halaman profil/detail psikolog terpisah**. Sebelumnya daftar psikolog langsung menuju reservasi; kini pengguna bisa melihat profil lengkap (bio, kontak, lisensi, area layanan) dan jadwal tersedia sebelum memutuskan reservasi.

### Endpoint baru
| Method | Path | Akses | Keterangan |
|---|---|---|
| GET | `/api/psychologists/:id` | login | Detail psikolog (profil + area layanan + jadwal `available`) |

> **Catatan routing:** route `GET /:id` ditaruh **setelah** route spesifik (`/categories`, `/me/reservations`, `/:id/schedules`) agar tidak bentrok. Endpoint `/:id/schedules` tetap khusus untuk psikolog pemilik/admin (403 untuk user) — karena itu halaman detail memakai jadwal yang disertakan di `GET /:id`.

### File yang diubah/dihasilkan
- `backend/controllers/psychologistController.js` — `getPsychologistDetail` (profil + area + jadwal available) + export.
- `backend/routes/psychologists.js` — route `GET /:id`.
- `frontend/pages/psychologist-detail.html` — **baru**: halaman detail (judul, lisensi, profil, jadwal tersedia).
- `frontend/js/psychologist-detail.js` — **baru**: ambil `?id=`, render profil & jadwal, tombol reservasi.
- `frontend/js/psychologists.js` — kartu daftar kini menampilkan tombol **"Lihat Profil"** (ke `psychologist-detail.html?id=...`) + "Lihat Jadwal".

### Verifikasi (aktual)
- `GET /psychologists/1` → 200: nama, email, telepon, `licenseNo=PSI-001`, bio, 4 area layanan, 3 jadwal available.
- `GET /psychologists/999` → 404 `Psikolog tidak ditemukan.`
- Route lama tidak rusak: `GET /psychologists/categories` → 200; `GET /psychologists/1/schedules` → 403 (perilaku existing untuk user).
- Frontend (mock DOM): judul profil benar, profil render bio + area layanan + tombol "Buat Reservasi", jadwal render slot + "Pilih Slot"; `node --check` lolos.

---

*Dokumentasi lanjutan akan ditambahkan setelah setiap fase berikutnya selesai.*

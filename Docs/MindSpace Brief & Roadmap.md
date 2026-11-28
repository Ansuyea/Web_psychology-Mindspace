# MindSpace — Brief & Roadmap (Acuan Utama)

> Dokumen ini menjadi **acuan utama** sebelum/ketika membangun MindSpace.
> **Prinsip:** pahami dan jelaskan materi dulu, baru eksekusi kode (*learning by doing*).

---

## 1. Ringkasan Proyek

MindSpace = website layanan informasi kesehatan mental dan reservasi konsultasi psikolog: asesmen awal, mencari psikolog, reservasi, dan artikel edukasi.

**PENTING:** Asesmen **bukan alat diagnosis** dan tidak boleh diklaim menghasilkan diagnosis. Fungsinya hanya mengumpulkan informasi awal. Penilaian/interpretasi/instrumen harus ditinjau psikolog profesional.

Tujuan:
1. Pengalaman awal mudah & tidak menghakimi.
2. Mengumpulkan informasi awal tentang yang dirasakan/dibebani.
3. Membantu menemukan psikolog sesuai area kebutuhan/preferensi.
4. Memudahkan reservasi dan notifikasi.
5. Menyediakan artikel edukasi kesehatan mental.

Target: bangun **MVP** dulu, bertahap, setiap fitur berjalan sebelum menambah kompleksitas.

---

## 2. Aktor & Hak Akses (RBAC)

RBAC wajib: **backend memvalidasi hak akses di setiap endpoint**, bukan sekadar menyembunyikan menu di frontend.

### 2.1 User
- Registrasi, login, logout.
- Mengelola profil dasar.
- Mengisi asesmen awal (boleh melewati pertanyaan opsional).
- Melihat ringkasan asesmen.
- Melihat rekomendasi psikolog yang relevan/umum.
- Memilih psikolog & jadwal tersedia.
- Melihat status & riwayat reservasi.
- Membaca & mencari artikel.
- **Mencatat suasana hati harian dan melihat riwayat/tren suasana hati (mood tracking).**

### 2.2 Psikolog
- Login area psikolog; lihat reservasi yang ditugaskan.
- Lihat ringkasan asesmen / skrining klien.
- Lihat jadwal konsultasi; perbarui status konsultasi sesuai hak akses.

### 2.3 Admin
- Mengelola akun & role; data psikolog & kompetensi/area layanan; jadwal.
- Mengelola artikel & kategori.
- Melihat/mengelola reservasi.
- Mengelola kategori asesmen, pertanyaan, pilihan jawaban sesuai kewenangan.

---
###Ketentuan Desain & Tema:
- Tema Visual: Bisnis dan berkelas kesan menenangkan dan aman.
- Warna yang digunakan untuk design:  
Ungu tua #907c95
Ungu Muda #bfb0c3
Kuning Pastel #F7F1B2
Putih 
- Warna Teks & Aksen: Teks utama berwarna putih agar kontras. Gunakan warna aksen kuning pucat/krem untuk tombol (Call-to-Action) atau elemen sorotan (highlight).
- Tipografi: Gunakan font modern, bersih, dan ramah seperti Google Fonts 'Poppins' atau 'Inter'.
- Layout: Responsive (Mobile-friendly), modern, rapi.

## 3. Fitur Utama

### 3.1 Landing Page
Hero, penjelasan layanan & cara kerja, ringkasan fitur, kontak/footer, navigasi login/register.

### 3.2 Registrasi & Autentikasi
Registrasi (nama, email, password); validasi frontend+backend; email unik; password di-hash (bukan plaintext); login/logout; sesi/token aman; middleware autentikasi & role. 
(gambar landing page yang di inginkan ada di folder Preview design, tombolnya itu diubah menjadi tombol login and  sign up)

### 3.3 Asesmen Awal (bukan diagnosis)
Alur: buka menu → penjelasan tujuan/batasan/privasi → isi pertanyaan (tinjauan profesional) → sebagian opsional → pilihan "Belum tahu"/"Tidak yakin"/lewat → simpan jawaban & status → tampilkan ringkasan netral → ringkasan dapat dilihat psikolog yang menerima reservasi dari user.

Kategori pemicu (contoh): Akademik/pekerjaan; Hubungan; Keluarga; Pertemanan/sosial; Kondisi pribadi/perubahan hidup; Lainnya; Belum tahu/tidak yakin; Memilih tidak menjawab.
*(Daftar/kategori/redaksi/interpretasi/instrumen final harus ditinjau profesional.)*

**Aturan jawaban kosong:**
- Pertanyaan dilewati ≠ jawaban "tidak ada masalah".
- Bedakan data: kosong / belum tahu / menolak menjawab.
- Jika pemicu tidak diketahui/lewat → hasil **"Kebutuhan konsultasi umum / belum teridentifikasi"**; jangan memaksakan kategori/spesialisasi; tampilkan psikolog umum/daftar lengkap.
- Jangan menyimpulkan kondisi hanya dari satu jawaban/pertanyaan.

Hasil pakai bahasa hati-hati, mis.:
- "Informasi awalmu menunjukkan hal yang paling ingin dibahas berkaitan dengan tekanan akademik."
- "Kamu belum menentukan pemicu utama. Kamu bisa memilih konsultasi umum."
- "Ringkasan ini bukan diagnosis dan tidak menggantikan pemeriksaan profesional."
Hindari label seperti "Kamu mengalami gangguan X".

Rekomendasi psikolog: area layanan terverifikasi admin; jika kategori diketahui tampilkan psikolog relevan; jika kosong → opsi umum/daftar; user tetap bebas memilih; rekomendasi bersifat bantuan navigasi, bukan penetapan; jangan klaim spesialisasi tak terverifikasi.

### 3.4 Reservasi Psikolog
Daftar & profil psikolog; area layanan; jadwal & slot tersedia; pilih tanggal/jam; formulir konfirmasi; simpan ke DB; status `pending/confirmed/completed/cancelled`; riwayat; dashboard psikolog; cegah double booking (validasi backend+database, transaksi/constraint); pembatalan/perubahan sesuai aturan; notifikasi email.

### 3.5 Notifikasi Email
Konfirmasi & pembaruan status reservasi; berisi nama psikolog, tanggal, jam, status; **jangan** sertakan jawaban asesmen/detail sensitif; SMTP di environment variables; jika gagal kirim, data tetap ditangani benar dan kegagalan dicatat.

### 3.6 Artikel Kesehatan Mental
Daftar, kategori, detail, pencarian sederhana, artikel terbaru; CRUD admin; cantumkan penulis/sumber/tanggal; konten tidak menggantikan konsultasi profesional.

### 3.7 Dashboard
- **User:** ringkasan profil; riwayat asesmen; ringkasan asesmen; rekomendasi/daftar psikolog; reservasi mendatang & riwayat.
- **Psikolog:** jadwal; daftar reservasi ditugaskan; ringkasan asesmen klien yang melakukan reservasi dengan dirinya; pembaruan status konsultasi.
- **Admin:** statistik dasar; manajemen user/psikolog, area layanan, jadwal/reservasi, asesmen, artikel.

### 3.8 Mood Tracking (Jurnal Suasana Hati)
Fitur pendamping untuk membantu user menyadari pola emosi. **Bukan alat diagnosis.**

- User mencatat suasana hati harian dengan **skala 5 tingkat (emoji)** + catatan singkat opsional.
- Sistem menyimpan log harian (1 per hari, dapat diperbarui).
- Menampilkan riwayat & **grafik tren** (mis. 7/30 hari terakhir).
- Data **terpisah dari asesmen** dan tidak masuk ringkasan klinis; tidak dikirim ke email; tidak otomatis dibagikan ke psikolog.
- Bahasa tetap netral; jangan menghubungkan mood dengan diagnosis.

---

## 4. Tech Stack (MVP vanilla)

| Bagian | Teknologi |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (vanilla) |
| Backend | Node.js + Express.js |
| Database | MySQL (driver `mysql2`) |
| Email | Nodemailer + SMTP |
| API testing | Postman / Thunder Client |
| Version control | Git & GitHub |

Prinsip arsitektur:
- Frontend & backend dipisah folder; komunikasi via REST API.
- Hanya backend yang mengakses MySQL (jangan hubungkan browser langsung ke DB).
- Gunakan `.env` untuk rahasia; prepared statements/parameterized queries; validasi & otorisasi di backend.
- **MVP: vanilla JS/HTML/CSS.** Jangan tambah React/TypeScript/ORM/layanan kompleks sebelum dasar dipahami; jika berubah, jelaskan dulu.

---

## 5. Struktur Folder (boleh berkembang; buat file saat modul dikerjakan)

```text
mindspace/
├── frontend/
│   ├── index.html
│   ├── pages/  login, register, assessment, assessment-result,
│   │           psychologists, psychologist-detail, reservation,
│   │           my-reservations, articles, article-detail, mood
│   ├── css/    style, auth, assessment, dashboard
│   ├── js/     main, api, auth, assessment, reservation, articles, mood
│   └── assets/ images, icons
├── backend/
│   ├── config/ database.js
│   ├── controllers/, routes/, middleware/, services/emailService.js, validators/
│   ├── app.js, server.js, package.json, .env.example
├── database/  schema.sql, seed.sql
├── .gitignore, README.md
```

---

## 6. Rancangan Database

Nama DB: `mindspace_db`.

| Tabel | Fungsi |
|---|---|
| `users` | Akun user, admin, psikolog (dengan role) |
| `psychologists` | Profil profesional psikolog |
| `service_areas` | Kategori area layanan/kebutuhan konsultasi |
| `psychologist_service_areas` | Relasi many-to-many psikolog ↔ area layanan |
| `assessment_categories` | Kategori informasi asesmen |
| `questions` | Pertanyaan asesmen |
| `answer_options` | Pilihan jawaban (pertanyaan tertutup) |
| `assessment_attempts` | Satu sesi asesmen milik user |
| `assessment_answers` | Jawaban per pertanyaan |
| `assessment_summaries` | Ringkasan hasil asesmen awal |
| `schedules` | Slot jadwal psikolog |
| `reservations` | Reservasi user pada slot |
| `articles` / `article_categories` | Artikel & kategori |
| `mood_logs` | Catatan suasana hati harian user |

Catatan desain:
- PK/FK sesuai; `UNIQUE` email; `created_at`/`updated_at` pada tabel relevan.
- Relasi psikolog–area layanan = many-to-many.
- Jawaban opsional dukung status: `answered/skipped/unsure/prefer_not_to_say`; kosong ≠ skor nol otomatis.
- Simpan data asesmen seminimal mungkin; pertimbangkan retensi/penghapusan data sensitif.
- `mood_logs`: `user_id` **wajib (NOT NULL, FK ke `users`)** karena mood terhubung ke akun, `mood_value` (1–5), `note` opsional, `logged_at` (1 per hari per user), `created_at`.

---

## 7. Roadmap (berurutan; setiap fase punya hasil teruji)

- **Fase 0 — Analisis & perencanaan:** pahami tujuan/batasan; aktor & hak akses; user stories & acceptance criteria; daftar halaman; user flow; wireframe; tinjau pertanyaan/kategori asesmen bersama profesional; ERD & rancangan DB. → dokumen kebutuhan, user flow, wireframe, ERD.

- **Fase 1 — Persiapan & frontend dasar:** Git repo; struktur folder; landing page; navbar/footer; login/register (visual); daftar psikolog & artikel (data dummy); responsive. → prototype frontend statis.

- **Fase 2 — Database & backend dasar:** buat DB MySQL; tabel & relasi inti; seed data; inisialisasi Node/Express; koneksi MySQL; endpoint health check; pahami routing/controller/middleware/request/response; uji API (Postman/Thunder Client). → backend berjalan & terhubung MySQL.

- **Fase 3 — Authentication & role:** API register; validasi email/password; hash password; API login/logout; sesi/token aman; middleware autentikasi & role; proteksi endpoint/halaman per role. → user bisa daftar/login dengan hak akses benar.

- **Fase 4 — Assessment awal:** simpan kategori & pertanyaan; tampilkan pertanyaan dari backend; tangani wajib/opsional, "belum tahu", "menolak menjawab"; simpan jawaban & status; aturan pengolahan hasil (revisi profesional); ringkasan netral; jalur "kebutuhan umum/belum teridentifikasi"; riwayat asesmen; uji kasus lengkap/sebagian kosong/semua pemicu dilewati. → user bisa isi asesmen & terima ringkasan tanpa klaim diagnosis.

- **Fase 5 — Personalisasi psikolog:** simpan area layanan/kompetensi; hubungkan psikolog–area; aturan pencocokan kategori↔area; tampilkan psikolog relevan jika teridentifikasi; konsultasi umum/daftar jika tidak; izinkan user memilih lain; jelaskan rekomendasi informatif. → rekomendasi transparan & tidak memaksa.

- **Fase 6 — Jadwal & reservasi:** CRUD jadwal; tampilkan slot tersedia; pilih tanggal/jam; buat reservasi; validasi slot di backend; cegah double booking; kelola status; riwayat; uji pemesanan bersamaan & pembatalan. → alur reservasi konsisten.

- **Fase 7 — Email & artikel:** atur SMTP via env; template email konfirmasi; kirim email setelah reservasi; tangani kegagalan kirim; CRUD artikel admin; daftar/detail/kategori/pencarian artikel. → email reservasi & modul artikel berfungsi.

- **Fase 8 — Dashboard, integrasi, pengujian:** dashboard user/psikolog/admin; integrasi seluruh halaman dengan API; uji validasi input, autentikasi/otorisasi, akses data asesmen, reservasi & double booking, tampilan mobile; perbaikan bug & dokumentasi; persiapan deployment; **integrasikan fitur mood tracking (log & grafik tren) ke dashboard user.** → MVP terintegrasi siap demonstrasi.

## 8. Ketentuan Wajib untuk AI Coding Agent

### 8.1 Learning by Doing
1. Jangan langsung menulis/mengubah kode.
2. Jelaskan dulu materi/konsep (bahasa Indonesia ramah pemula): tujuan fitur, konsep pemrograman, peran HTML/CSS/JS/backend/database, alur data user→DB→frontend, fungsi file, alasan pendekatan.
3. Beri contoh/analogi bila konsep baru.
4. Tulis rencana langkah & file yang disentuh.
5. **Tunggu persetujuan user sebelum mengubah kode/menjalankan perintah yang mengubah project.**
6. Kerjakan bertahap kecil dan jelaskan perubahan penting.
7. Jelaskan cara menjalankan & menguji.
8. Beri latihan kecil/pertanyaan pemahaman.
9. Jangan anggap user paham hanya karena kode berjalan.

### 8.2 Gaya Penjelasan
Bahasa Indonesia jelas & ramah pemula; jelaskan istilah teknis saat pertama muncul; jangan hanya kode tanpa penjelasan; jangan terlalu banyak konsep baru sekaligus; saat error, jelaskan penyebab & cara menelusuri; dorong user membaca/menjalankan/mengubah/menguji sendiri.

### 8.3 Aturan Implementasi
Satu modul/tujuan kecil dalam satu waktu; jangan bangun seluruh website sekaligus; jangan ubah file tak berkaitan; periksa struktur/kode yang ada sebelum edit; pertahankan pola penamaan & arsitektur; jangan hapus/timpa pekerjaan user tanpa persetujuan; jangan buat fitur tambahan yang belum diminta; jangan mengarang hasil pengujian; gunakan data dummy (bukan data pribadi nyata); jangan taruh password/API key/kredensial di source code/repo.

### 8.4 Keamanan & Privasi
Password wajib di-hash; validasi input frontend+backend; parameterized query/prepared statements; lindungi endpoint dengan auth & otorisasi; least privilege; jangan tampilkan data asesmen ke pihak tak berwenang; jangan kirim jawaban/detail sensitif asesmen via email; simpan rahasia di environment variables; jangan klaim diagnosis otomatis; sediakan jalur bantuan yang sesuai (mekanisme ditinjau profesional) jika instrumen profesional mengidentifikasi kebutuhan penanganan segera.

### 8.5 Format Respons Agent (urutan tiap tugas)
**A. Tujuan** (dibuat apa & mengapa) → **B. Materi Pembelajaran** (konsep, istilah, contoh) → **C. Alur Sistem** (alur user, request/response, penyimpanan/pengambilan data) → **D. Rencana Implementasi** (file, langkah, dependensi) → **E. Konfirmasi** (minta persetujuan sebelum ubah kode) → **F. Implementasi** (setelah disetujui, tampilkan perubahan terstruktur) → **G. Pengujian & Evaluasi** (cara jalankan, skenario, hasil aktual, potensi error & debugging) → **H. Latihan Pemahaman** (1–2 pertanyaan singkat).

---

## 9. Definisi Selesai (DoD)

Fitur dianggap selesai jika: tujuan & alur dijelaskan; implementasi sesuai kebutuhan; validasi frontend+backend berjalan; hak akses diperiksa; data tersimpan/terbaca benar; skenario normal & gagal diuji; tidak ada rahasia di source code; user memahami cara kerja dasar; dokumentasi singkat diperbarui bila perlu.

---

## 10. Prioritas MVP

1. Landing page & navigasi.
2. Registrasi, login, role dasar.
3. Asesmen awal (pertanyaan siap pakai).
4. Penanganan jawaban opsional & kategori umum/belum teridentifikasi.
5. Rekomendasi/daftar psikolog berdasarkan area layanan.
6. Jadwal & reservasi.
7. Email konfirmasi.
8. Artikel & dashboard dasar.
9. **Mood tracking dasar (log & tren) di dashboard user.**


---

## 11. Instruksi Awal untuk AI Coding Agent

1. Jangan langsung membuat kode.
2. Tinjau repo & jelaskan kondisi project yang ada.
3. Identifikasi apakah project kosong atau sudah ada implementasi.
4. Buat daftar hal yang ada & belum ada.
5. Mulai dari **Fase 0**.
6. Jelaskan materi dulu sesuai Learning by Doing.
7. Ajukan satu pertanyaan klarifikasi hanya jika ada keputusan penting yang belum bisa ditentukan dari dokumen.
8. Minta persetujuan sebelum membuat/mengubah file.

**Pegangan utama:** MindSpace adalah project pembelajaran. Keberhasilan bukan hanya website berjalan, tetapi juga kemampuan pemilik project memahami & menjelaskan kode yang dibangun.



Tombol "Catat mood" terpotong di sisi kanan (teks dan tepi tombol
tidak terlihat penuh). Perbaiki tombolnya supaya:

1. Lebar tombol menyesuaikan isi teks (width: auto / fit-content),
   dengan padding horizontal yang cukup (mis. 16–20px).
2. Teks tidak terpotong: tambahkan white-space: nowrap.
3. Tidak ada overflow: hidden pada parent yang memotong tombol;
   kalau ada, ganti ke overflow: visible atau beri ruang ekstra.
4. Tombol tetap muat di layar sempit (mobile): kalau tidak cukup,
   biarkan wrap ke baris baru atau gunakan flex-wrap di container-nya.
5. Jangan ubah warna, font, atau fungsi tombol yang sudah ada.

Setelah diperbaiki, jelaskan singkat apa penyebabnya dan apa yang
kamu ubah.
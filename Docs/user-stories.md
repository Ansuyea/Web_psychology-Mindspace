# MindSpace — User Stories & Acceptance Criteria

> Turunan dari *MindSpace Brief & Roadmap.md*. Format: user story → acceptance criteria (skenario normal & gagal).

---

## User

### US-U01 — Registrasi
Sebagai pengunjung, saya ingin mendaftar akun agar bisa mengakses layanan MindSpace.

- [ ] Form registrasi memuat nama, email, dan password.
- [ ] Validasi input di frontend dan backend (email format valid, password minimal 8 karakter).
- [ ] Email bersifat unik; jika sudah terdaftar, muncul pesan error.
- [ ] Password disimpan sebagai hash aman, bukan plaintext.
- [ ] Setelah berhasil, user diarahkan ke login atau langsung login.

### US-U02 — Login & Logout
Sebagai user, saya ingin login/logout agar sesi saya aman.

- [ ] Login dengan email + password yang benar berhasil.
- [ ] Login dengan kredensial salah menampilkan pesan error.
- [ ] Token/sesi dikelola aman; logout menghapus sesi.
- [ ] Middleware autentikasi melindungi endpoint yang memerlukan login.

### US-U03 — Kelola Profil
Sebagai user, saya ingin mengelola profil dasar saya.

- [ ] User dapat melihat dan mengubah nama/profil dasar.
- [ ] Perubahan tersimpan setelah validasi.

### US-U04 — Mengisi Asesmen Awal
Sebagai user, saya ingin mengisi asesmen awal untuk memahami kebutuhan konsultasi saya.

- [ ] Sebelum mengisi, ada penjelasan tujuan, batasan hasil, privasi, dan persetujuan penggunaan data.
- [ ] Pertanyaan ditampilkan dari backend; sebagian opsional (bisa dilewati).
- [ ] Tersedia pilihan "Belum tahu / Tidak yakin" dan "Memilih untuk tidak menjawab".
- [ ] Jawaban beserta statusnya (`answered/skipped/unsure/prefer_not_to_say`) tersimpan.

### US-U05 — Melihat Ringkasan Asesmen
Sebagai user, saya ingin melihat ringkasan hasil asesmen yang netral.

- [ ] Ringkasan memakai bahasa hati-hati, tanpa klaim diagnosis (mis. tidak ada label "kamu mengalami gangguan X").
- [ ] Jika pemicu tidak teridentifikasi, hasil menunjukkan "kebutuhan konsultasi umum / belum teridentifikasi".
- [ ] Ada catatan "ringkasan ini bukan diagnosis".

### US-U06 — Melihat Rekomendasi Psikolog
Sebagai user, saya ingin melihat rekomendasi psikolog yang relevan.

- [ ] Jika kategori teridentifikasi, tampilkan psikolog dengan area layanan relevan.
- [ ] Jika tidak teridentifikasi, tampilkan opsi konsultasi umum/daftar psikolog lengkap.
- [ ] User tetap bisa memilih psikolog lain (rekomendasi bersifat informatif).

### US-U07 — Melihat & Memilih Psikolog
Sebagai user, saya ingin melihat profil psikolog dan jadwal yang tersedia.

- [ ] Daftar psikolog menampilkan profil, area layanan/kompetensi.
- [ ] Halaman detail psikolog menampilkan informasi lengkap.
- [ ] Slot jadwal hanya menampilkan slot yang tersedia.

### US-U08 — Membuat Reservasi
Sebagai user, saya ingin membuat reservasi konsultasi.

- [ ] User memilih psikolog, tanggal, dan jam.
- [ ] Ada formulir konfirmasi sebelum reservasi tersimpan.
- [ ] Reservasi tersimpan di database dengan status `pending`.
- [ ] Mencegah double booking (validasi di backend+database).
- [ ] Email konfirmasi terkirim (nama psikolog, tanggal, jam, status) tanpa detail asesmen.

### US-U09 — Melihat Status & Riwayat Reservasi
Sebagai user, saya ingin melihat status dan riwayat reservasi.

- [ ] Dashboard user menampilkan reservasi mendatang dan riwayat.
- [ ] Status tampil jelas: `pending/confirmed/completed/cancelled`.

### US-U10 — Membaca & Mencari Artikel
Sebagai user, saya ingin membaca dan mencari artikel edukasi.

- [ ] Daftar artikel + kategori tersedia di [ ] [ Detail artikel menampilkan penulis/sumber, tanggal, dan konten.
- [ ] Pencarian sederhana berjalan.

### US-U11 — Mood Tracking
Sebagai user, saya ingin mencatat suasana hati harian dan melihat trennya.

- [ ] User bisa memilih suasana hati (skala 5 tingkat) + catatan singkat opsional.
- [ ] Maksimal satu log per hari per user (bisa diperbarui).
- [ ] Dashboard menampilkan riwayat & grafik tren (mis. 7/30 hari).
- [ ] Data mood terpisah dari asesmen dan tidak masuk email.

---

## Psikolog

### US-P01 — Login Area Psikolog
Sebagai psikolog, saya ingin login ke area khusus psikolog.

- [ ] Login dengan role psikolog masuk ke dashboard psikolog.
- [ ] RBAC divalidasi backend; user biasa tidak bisa akses area psikolog.

### US-P02 — Melihat Jadwal & Reservasi
Sebagai psikolog, saya ingin melihat reservasi dan jadwal saya.

- [ ] Dashboard menampilkan jadwal dan daftar reservasi yang ditugaskan.
- [ ] Detail reservasi bisa dibuka.

### US-P03 — Melihat Ringkasan Asesmen Klien
Sebagai psikolog, saya ingin melihat ringkasan asesmen klien yang melakukan reservasi dengan saya.

- [ ] Dashboard menampilkan ringkasan skrining pasien yang memilih jadwal dengan psikolog tersebut.
- [ ] Ringkasan hanya tampil untuk pasien yang membuat reservasi dengan psikolog yang sama (bukan psikolog lain).
- [ ] Hanya ringkasan netral yang tampil (bukan jawaban rinci asesmen).

### US-P04 — Memperbarui Status Konsultasi
Sebagai psikolog, saya ingin memperbarui status konsultasi.

- [ ] Status dapat diubah sesuai hak akses (mis. `confirmed → completed`).
- [ ] Perubahan terekam benar.

---

## Admin

### US-A01 — Login Area Admin
Sebagai admin, saya ingin login ke area admin.

- [ ] Login role admin masuk ke dashboard admin; RBAC divalidasi backend.

### US-A02 — Kelola Akun & Role
Sebagai admin, saya ingin mengelola user dan role.

- [ ] CRUD akun pengguna; ubah role sesuai kewenangan.

### US-A03 — Kelola Psikolog & Area Layanan
Sebagai admin, saya ingin mengelola data psikolog & kompetensi.

- [ ] CRUD psikolog; hubungkan dengan satu/lebih area layanan.

### US-A04 — Kelola Jadwal
Sebagai admin, saya ingin mengelola jadwal psikolog.

- [ ] CRUD jadwal/slot.

### US-A05 — Kelola Artikel
Sebagai admin, saya ingin mengelola artikel.

- [ ] CRUD artikel & kategori; cantumkan penulis/sumber/tanggal.

### US-A06 — Kelola Asesmen
Sebagai admin, saya ingin mengelola pertanyaan & kategori asesmen.

- [ ] CRUD kategori, pertanyaan, pilihan jawaban sesuai kewenangan.

### US-A07 — Kelola Reservasi
Sebagai admin, saya ingin melihat & mengelola reservasi.

- [ ] Lihat seluruh reservasi; kelola status; lihat statistik dasar.

---

## Catatan Lintas-Aktor

- Semua operasi data sensitif (asesmen, mood) mengikuti aturan privasi brief.
- Semua endpoint yang dilindungi wajib divalidasi otorisasi di backend (RBAC), bukan hanya di frontend.

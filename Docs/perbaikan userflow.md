# TASK: MINSPACE — EXISTING USER FLOW REFACTORING

Saya ingin melakukan perbaikan user flow dan navigasi pada proyek website MindSpace yang sudah ada.

PENTING:
Untuk tahap ini, saya BELUM ingin melakukan redesign tampilan frontend.

Saya sedang menyiapkan desain HTML dan CSS baru secara terpisah. Oleh karena itu, fokus pekerjaan saat ini hanya memperbaiki alur penggunaan website, routing, navigasi, autentikasi, dan integrasi antarhalaman.

Gunakan tampilan frontend yang sudah ada untuk sementara.

## 1. TUJUAN

Memperbaiki user flow website MindSpace agar sesuai dengan rancangan baru tanpa membangun ulang proyek dari awal.

Backend, database, API, dan fitur yang sudah berjalan harus tetap dipertahankan selama masih relevan.

## 2. RANCANGAN USER FLOW BARU

### A. Landing Page
- Menjadi halaman pertama ketika pengguna membuka website.
- Dapat diakses tanpa login.
- Menyediakan tombol Login dan Registrasi.

### B. Login dan Registrasi
- Pengguna lama dapat login.
- Pengguna baru dapat membuat akun.
- Integrasikan dengan sistem autentikasi yang sudah ada.
- Setelah berhasil login atau registrasi, arahkan pengguna ke Dashboard.

### C. Dashboard

Dashboard memiliki lima menu utama:

1. Mood Tracking
2. Reservasi
3. Profile
4. Artikel
5. Layanan Tes

Tambahkan fitur Logout.

### D. Mood Tracking
- Pengguna dapat mencatat mood.
- Pengguna dapat memberikan catatan terkait kondisi mood.
- Data dapat disimpan.
- Pengguna dapat melihat riwayat mood.

### E. Reservasi

Perbaiki alur reservasi dengan urutan:

1. Pengguna membuka Reservasi.
2. Pengguna mengerjakan Tes Skrining Awal.
3. Sistem memproses dan menampilkan ringkasan hasil skrining.
4. Pengguna melanjutkan ke halaman pemilihan psikolog.
5. Pengguna memilih psikolog.
6. Pengguna menentukan jadwal.
7. Pengguna melakukan konfirmasi reservasi.

Pengguna tidak boleh melewati skrining awal untuk langsung memilih psikolog.

Simpan jawaban skrining dan hubungkan dengan proses reservasi jika didukung oleh sistem yang ada.

Hasil skrining bukan diagnosis psikologis.

### F. Profile
- Menampilkan informasi pengguna.
- Menyediakan edit profil.
- Menampilkan riwayat Mood Tracking.
- Menampilkan riwayat skrining.
- Menampilkan riwayat reservasi.

### G. Artikel
- Menampilkan daftar artikel.
- Memungkinkan pengguna membuka detail artikel.
- Pertahankan integrasi data yang sudah ada.

### H. Layanan Tes

Untuk saat ini hanya berupa placeholder dengan tiga kategori:
- Tes MBTI.
- Tes Kecerdasan.
- Tes Tingkat Stres.

Tampilkan informasi bahwa fitur masih dalam pengembangan. Belum perlu membuat sistem pengerjaan dan perhitungan tes.

### I. Logout
- Mengakhiri sesi pengguna.
- Mengarahkan pengguna ke Landing Page.
- Memastikan halaman internal tidak dapat diakses tanpa autentikasi.

## 3. BATASAN PENGERJAAN

Untuk tahap ini:

1. Jangan melakukan redesign UI.
2. Jangan mengganti CSS atau layout secara menyeluruh.
3. Jangan mengubah tampilan menjadi desain baru.
4. Jangan membangun ulang frontend.
5. Jangan mengganti framework.
6. Jangan menghapus backend.
7. Jangan mengubah database tanpa alasan teknis dan analisis.
8. Jangan mengganti API endpoint tanpa alasan teknis.
9. Jangan menghapus fitur yang sudah berfungsi.
10. Jangan menggunakan data dummy untuk menggantikan data asli.

Fokus pada user flow, routing, authentication, authorization, navigasi, dan integrasi fitur.

## 4. TAHAPAN KERJA

### Tahap 1 — Audit
Analisis proyek yang ada:
- Struktur folder.
- Routing.
- Authentication.
- Authorization.
- Backend.
- API.
- Database.
- Halaman yang tersedia.
- Fitur yang sudah berfungsi.

### Tahap 2 — Analisis User Flow
Bandingkan alur lama dengan rancangan baru.

Identifikasi:
- Halaman yang perlu dipindahkan atau ditambahkan.
- Routing yang perlu diperbaiki.
- Navigasi yang perlu diubah.
- Integrasi fitur yang belum sesuai.
- Potensi konflik dengan sistem lama.

### Tahap 3 — Implementation Plan
Sebelum mengubah kode, berikan:
- Hasil audit.
- Diagram user flow baru.
- Daftar masalah.
- Daftar file yang akan diubah.
- Rencana perbaikan.

### Tahap 4 — Implementation
Lakukan perubahan secara bertahap.

Gunakan tampilan frontend yang sudah ada. Jangan melakukan perubahan visual besar.

### Tahap 5 — Testing
Uji seluruh alur:
- Landing Page.
- Login.
- Registrasi.
- Redirect.
- Dashboard.
- Seluruh menu.
- Alur skrining dan reservasi.
- Profile.
- Artikel.
- Placeholder layanan tes.
- Logout.
- Proteksi halaman.
- Integrasi API dan database.

## 5. OUTPUT YANG DIHARAPKAN

Setelah pekerjaan selesai, saya ingin memiliki website MindSpace yang user flow-nya sudah benar dan seluruh fitur utamanya dapat diakses sesuai alur yang direncanakan.

Desain visual belum perlu diperbarui.

Prinsip pengerjaan:

**FIX THE USER FLOW FIRST. REDESIGN THE UI LATER.**

Jangan langsung melakukan perubahan sebelum menyelesaikan audit dan menyampaikan rencana implementasi.

---

# PERBAIKAN

## Perbaikan: Tombol "Catat mood" terpotong

- **Gejala:** tombol "Catat mood" di dashboard terpotong di sisi kanan (teks dan tepi tombol tidak terlihat penuh).
- **Penyebab:** kelas dasar `.btn` di `frontend/css/style.css` **tidak memiliki `padding`** — padding hanya ada pada `.btn-sm` dan `.btn-lg`. Tombol tanpa ukuran (mis. "Catat mood") tidak punya ruang horizontal, sehingga teks menempel ke tepi dan tampak terpotong.
- **Perbaikan:** tambah `padding: 12px 20px` pada `.btn` dasar (selaras dengan brief: lebar `fit-content`, `white-space: nowrap`, padding 16–20px). Warna/font/fungsi tidak diubah.
- **Catatan:** container mood dashboard sudah memakai `flex-wrap: wrap`, sehingga di layar sempit tombol akan wrap ke baris baru (tidak terpotong).
- **File:** `frontend/css/style.css` (aturan `.btn`).
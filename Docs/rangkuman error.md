# Rangkuman Error MindSpace

## Ringkasan Masalah

Database `mindspace` tidak bisa terhubung. Setelah diperiksa, ada **dua error utama** yang membuat backend (server) gagal jalan sama sekali.

---

## Error 1: Port Server Bentrok dengan MySQL

### Gejala
- Backend tidak pernah berhasil menyala.
- Muncul error `EADDRINUSE: address already in use :::5000` saat server dijalankan.
- Frontend tidak bisa mengakses API.

### Penyebab
File `server/.env` salah konfigurasi:

```
PORT=3306
CLIENT_URL=http://localhost:3306
```

- `PORT=3306` adalah port milik **MySQL**, bukan port server Express.
- Karena MySQL sudah memakai port `3306`, server Express gagal mengikat port yang sama (`EADDRINUSE`).
- `CLIENT_URL` juga salah arah, sehingga CORS memblokir request dari frontend.

### Perbaikan
File `server/.env` diubah menjadi:

```
PORT=5000
CLIENT_URL=http://localhost:5173
```

- `PORT=5000` = port server Express.
- `CLIENT_URL=http://localhost:5173` = alamat frontend (Vite).

---

## Error 2: Modul `bcrypt` Gagal Dimuat di Windows

### Gejala
Setelah port dibetulkan, muncul error baru:

```
Error: Cannot find module '...\node_modules\bcrypt\lib\binding\napi-v3\bcrypt_lib.node'
```

### Penyebab
`bcrypt` adalah modul native (butuh kompilasi C++). Di Windows tanpa build tools, binary `bcrypt_lib.node` gagal dibuat sehingga modul tidak bisa dimuat.

### Perbaikan
- Ganti `bcrypt` dengan `bcryptjs` (murni JavaScript, API sama, tidak butuh kompilasi).
- Ubah baris di `server/src/routes/auth.js`:
  ```js
  import bcrypt from 'bcryptjs';
  ```
- Hapus paket `bcrypt` yang rusak (`npm uninstall bcrypt`).

---

## Masalah Tambahan: File `.env` Frontend Belum Ada

### Penyebab
Folder `client` hanya punya `.env.example`, belum ada `.env`, sehingga frontend tidak tahu alamat API.

### Perbaikan
Dibuat file `client/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

---

## Error 3: Register Gagal dengan "Failed to Fetch"

### Gejala
- Mengisi form Register di `pages/register.html`, lalu muncul pesan **"failed to fetch"**.
- Data tidak terkirim ke server.

### Penyebab
- Backend (Express) **tidak sedang berjalan** — tidak ada yang mendengarkan di port `5000`.
- `fetch()` ke `http://localhost:5000/api/auth/register` tidak menemukan koneksi → browser melempar `TypeError: Failed to fetch`.

### Perbaikan
- Jalankan backend:
  ```powershell
  cd backend
  npm run dev
  ```
- Verifikasi: `GET http://localhost:5000/api/health` → `{"status":"ok","database":"terhubung"}`.
- Endpoint register sendiri terbukti bekerja (mengembalikan `201` saat backend aktif).

---

## Error 4: Tombol "Kirim Skrining" Tidak Berfungsi

### Gejala
- Tombol "Kirim Skrining" di `pages/reservation.html` diklik tetapi tidak terjadi apa-apa, data tidak terkirim.

### Penyebab
- `frontend/js/reservation.js` (fungsi `submitScreening`) memanggil `document.getElementById('resultBox')` lalu mengakses `box.style.display`.
- Elemen `<div id="resultBox">` **tidak ada** di `reservation.html` → `box` bernilai `null` → error runtime `Cannot set properties of null` sebelum fetch dijalankan.

### Perbaikan
- Menambahkan elemen di `frontend/pages/reservation.html` (sebelum tombol submit):
  ```html
  <div id="resultBox" style="display:none"></div>
  ```

---

## Error 5: Quiz Tidak Menampilkan Tes / Tombol Nonaktif

### Gejala
- Halaman `quiz.html` tidak menampilkan daftar tes, atau hanya menampilkan "Link segera hadir" yang nonaktif.

### Penyebab
- Daftar tes berada di `frontend/js/quiz.js` (array `TESTS`), bukan di `quiz.html`.
- Pada satu versi, array `TESTS` **hilang** (file hanya berisi handler logout), sehingga daftar tidak dirender.
- Pada versi lain, nilai `url` masih `'#'`, sehingga `ready` bernilai `false` → tombol nonaktif.

### Perbaikan
- Memulihkan array `TESTS` di `quiz.js` beserta URL asli.
- Pastikan `url` bukan `'#'` agar tombol "Mulai Tes" aktif.
- Jika masih tampak "Link segera hadir" padahal kode sudah benar, ini murni **cache browser** → lakukan hard refresh (`Ctrl+Shift+R`) atau buka di mode incognito.

---

## Error 6: Perbaikan Sebelumnya Hilang Setelah Pergantian Branch/Commit

### Gejala
- Perbaikan yang sudah dilakukan (mood, reservation, quiz, index) tidak lagi tampak setelah ada commit/branch baru (mis. `1ef8927 "ver terbaru"`).

### Penyebab
- Branch kerja bergeser ke commit lain yang berisi versi lama file (perbaikan tidak ter-transfer/ter-overwrite).

### Perbaikan
- Verifikasi ulang setiap file terhadap daftar perbaikan (lihat `Docs/perbandingan-revisi.md`).
- Terapkan ulang perbaikan yang hilang:
  - `quiz.js`: pulihkan array `TESTS`.
  - `reservation.html`: tambah `resultBox`.
  - `index.html`: hapus nav & section explore, tambah script quote acak.
- Catatan: selalu commit perbaikan agar tidak hilang saat pindah branch.

---

## Hasil Setelah Perbaikan

Server berhasil jalan dan database terhubung:

```
Server MindSpace jalan di http://localhost:5000
GET /api/health -> {"status":"ok","database":"terhubung"}
```

---

## Cara Menjalankan

1. Pastikan **MySQL di XAMPP sudah Start**.
2. Buka terminal di folder `server`, jalankan:
   ```
   npm run dev
   ```
3. Buka terminal di folder `client`, jalankan:
   ```
   npm run dev
   ```
4. Cek koneksi database di: `http://localhost:5000/api/health`
   Harus muncul `"database":"terhubung"`.

---

## Catatan Penting

- Port standar pada proyek ini: **MySQL = 3306**, **Server = 5000**, **Frontend = 5173**.
- Jangan sampai tertukar antara port aplikasi dan port database.
- Jangan upload file `.env` ke GitHub (sudah ada di `.gitignore`).
- **"Failed to fetch"** pada browser umumnya berarti: (1) backend tidak berjalan, (2) URL API salah/CORS, atau (3) koneksi internet/network gagal. Selalu cek `GET /api/health` dulu.
- Setelah mengubah kode frontend, lakukan hard refresh (`Ctrl+Shift+R`) untuk menghindari cache lama.

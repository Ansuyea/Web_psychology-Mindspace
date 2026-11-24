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

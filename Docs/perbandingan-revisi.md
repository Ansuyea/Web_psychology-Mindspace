# Perbandingan Revisi — MindSpace

Dokumen ini mencatat perbandingan sebelum-sesudah untuk setiap revisi/perbaikan yang dilakukan pada frontend MindSpace.

---

## 1. Halaman Mood — Hapus Fitur "Tren Mood"

| Aspek | Sebelum | Sesudah |
|---|---|---|
| Konten | Ada kartu "Tren Mood" dengan grafik batang (SVG) & tombol toggle 7 Hari / 30 Hari | Kartu "Tren Mood" dihapus seluruhnya |
| File | `frontend/pages/mood.html`, `frontend/js/mood.js` | Sama, tapi kode trend dihapus |
| Fungsi | Grafik tren mood 7/30 hari, perbandingan nilai mood | Halaman hanya berisi: pilih suasana hati, catatan singkat, riwayat mood |
| Kode dihapus | — | `renderTrend()`, `refreshTrendButtons()`, variabel `trendDays`, event tombol `.trend-toggle` |

**Alasan:** User meminta menghapus tampilan tabel/grafik tracking mood agar halaman lebih sederhana.

---

## 2. Halaman Reservasi — Perbaiki Tombol "Kirim Skrining"

| Aspek | Sebelum | Sesudah |
|---|---|---|
| Gejala | Tombol "Kirim Skrining" tidak berfungsi, data tidak terkirim | Tombol berfungsi, jawaban terkirim ke `POST /api/assessment/attempts` |
| Penyebab | `reservation.js` memanggil `document.getElementById('resultBox')` tetapi elemen `<div id="resultBox">` tidak ada di HTML → error `null` saat klik | Elemen `<div id="resultBox" style="display:none">` ditambahkan |
| File | `frontend/js/reservation.js` (referensi) | `frontend/pages/reservation.html` (elemen ditambahkan di baris ~128) |

**Alasan:** Bug JS — referensi elemen DOM yang tidak ada, sehingga handler `submitScreening` gagal sebelum fetch.

---

## 3. Halaman Quiz — Sambungkan Link Tes Eksternal

| Aspek | Sebelum | Sesudah |
|---|---|---|
| Data | Array `TESTS` hilang / hanya berisi logout | Array `TESTS` dipulihkan dengan 3 tes: MBTI, Kecerdasan, Stres |
| URL | `url: '#'` (placeholder, tombol nonaktif "Link segera hadir") | URL asli pihak ketiga (16types.ai, myIQtested, Satupersen) |
| Perilaku | Tombol tidak bisa diklik | Tombol "Mulai Tes" aktif, membuka tab baru (`target="_blank"`) |
| File | `frontend/js/quiz.js` | Sama |

**Alasan:** User mengisi link di `quiz.html`, tetapi link berada di `quiz.js` (rendered dinamis). Setelah kode dipulihkan, tombol kembali berfungsi. Catatan: jika masih tampak "Link segera hadir", bersihkan cache browser / hard refresh.

---

## 4. Beranda (index.html) — Hapus Navigasi Bar & Section Explore/Discover

| Aspek | Sebelum | Sesudah |
|---|---|---|
| Navigasi atas | Ada `<nav class="main-nav">` dengan tautan How It Works / Features / Articles / About | Navigasi bar bagianhapus (hanya logo + Log In / Get Started) |
| Section konten | Ada `<section id="explore-discover">` dengan 3 kartu artikel statis | Section dihapus seluruhnya |
| Tombol hero | Tombol "Start Here" + "Explore" | Hanya "Start Here" (tautan Explore ke section yang dihapus ikut dibuang) |
| File | `frontend/index.html` | Sama |

**Alasan:** User meminta menghapus bagian explore/discover dan navigasi atas di beranda.

---

## 5. Beranda (index.html) — Quote Kartu "Pick A Card" Acak

| Aspek | Sebelum | Sesudah |
|---|---|---|
| Perilaku | Quote statis (satu kalimat tetap) | Quote diganti acak setiap kartu di-klik/di-flip |
| Implementasi | Hanya CSS flip (checkbox `#toggle-card-flip`) | Ditambahkan script JS mendengarkan event `change` pada checkbox, memilih quote acak dari 10 pilihan, tanpa mengulang quote yang sama berturut-turut |
| File | `frontend/index.html` | Sama (script ditambahkan sebelum `</body>`) |

**Alasan:** User ingin quote berubah-ubah acak saat kartu diklik, bukan selalu satu quote tetap.

---

## 6. Koneksi Backend (Catatan Hosting)

| Aspek | Sebelum | Sesudah |
|---|---|---|
| API URL | `http://localhost:5000/api` (hardcoded, `frontend/js/api.js`) | Belum diubah — tetap `localhost` |
| Status | Backend harus dijalankan manual (`node server.js`) agar frontend berfungsi | Backend tidak berjalan → frontend gagal connect ("failed to fetch") |
| Catatan | — | Saat hosting di Cloudflare Pages, `localhost` tidak ada di sisi server, sehingga fitur ber-backend (login/register, mood, reservasi) perlu diarahkan ke URL backend produksi |

**Alasan:** Ditemukan saat menangani error register "failed to fetch" — backend tidak berjalan.

---

## Ringkasan Perbaikan (status terakhir)

| No | Area | File | Status |
|---|---|---|---|
| 1 | Mood — hapus tren | `pages/mood.html`, `js/mood.js` | Beres |
| 2 | Reservasi — resultBox | `pages/reservation.html` | Beres |
| 3 | Quiz — link tes | `js/quiz.js` | Beres |
| 4 | Beranda — hapus nav & explore | `index.html` | Beres |
| 5 | Beranda — quote acak | `index.html` | Beres |
| 6 | Register — backend tidak jalan | (runtime) | Beres (backend dijalankan kembali) |

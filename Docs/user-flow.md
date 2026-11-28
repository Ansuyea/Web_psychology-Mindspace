# MindSpace — User Flow

> Representasi alur pengguna (teks) untuk setiap aktor. Ilustrasi diagram: Mermaid.

---

## 1. Guest / Pengunjung

```mermaid
flowchart LR
    A[Landing Page] --> B[Login]
    A --> C[Registrasi]
    C --> D[Login]
    D --> E[User Dashboard]
    A --> F[Lihat Psikolog]
    A --> G[Lihat Artikel]
    F --> H[Detail Psikolog]
    G --> I[Detail Artikel]
```

---

## 2. User

```mermaid
flowchart TD
    S[Login] --> D[User Dashboard]
    D --> A[Asesmen Awal]
    D --> M[Mood Tracking]
    D --> R[Reservasi]
    D --> AR[Artikel & Pencarian]
    D --> P[Profil]

    A --> A2[Tujuan/Privasi/Persetujuan]
    A2 --> A3[Isi Pertanyaan]
    A3 --> A4[Ringkasan Netral]
    A4 --> REC[Rekomendasi Psikolog]

    REC --> R
    M --> MH[Grafik Tren Mood]

    R --> R1[Pilih Psikolog]
    R1 --> R2[Pilih Jadwal/Slot]
    R2 --> R3[Konfirmasi]
    R3 --> R4[Tersimpan + Email]
    R4 --> R5[Status/Riwayat]
```

### Detail alur asesmen
1. Buka menu asesmen.
2. Baca penjelasan tujuan, batasan, privasi, persetujuan.
3. Isi pertanyaan (opsional bisa dilewati; tersedia "belum tahu"/"menolak menjawab").
4. Sistem simpan jawaban + status.
5. Sistem tampilkan ringkasan netral.
6. Bila kategori teridentifikasi → rekomendasi psikolog relevan; jika tidak → opsi umum/daftar.
 7. Ringkasan dapat dilihat psikolog yang menerima reservasi dari user.

### Detail alur mood tracking
1. User membuka dashboard → menu mood.
2. Pilih suasana hati (skala 5) + catatan opsional.
3. Sistem simpan (1 per hari, dapat diperbarui).
4. Dashboard menampilkan riwayat & grafik tren.
5. Data mood tidak dikirim ke email; terpisah dari asesmen.

### Detail alur reservasi
1. Lihat psikolog → pilih profil → lihat slot tersedia.
2. Pilih tanggal & jam → formulir konfirmasi.
3. Sistem validasi slot (backend+database, cegah double booking).
4. Reservasi tersimpan (`pending`), email konfirmasi terkirim.
5. Status berubah (`confirmed/completed/cancelled`); tampil di riwayat.

---

## 3. Psikolog

```mermaid
flowchart LR
    L[Login Psikolog] --> D[Dashboard Psikolog]
    D --> J[Jadwal]
    D --> R[Reservasi Ditugaskan]
    D --> AS[Ringkasan Asesmen Klien]
    D --> U[Perbarui Status Konsultasi]
    AS --> IZ[Pasien yang reservasi dengan psikolog ini]
```

---

## 4. Admin

```mermaid
flowchart LR
    L[Login Admin] --> D[Dashboard Admin]
    D --> S[Statistik Dasar]
    D --> U[Manajemen User & Role]
    D --> P[Manajemen Psikolog & Area Layanan]
    D --> SC[Manajemen Jadwal]
    D --> R[Manajemen Reservasi]
    D --> A[Manajemen Asesmen]
    D --> AR[Manajemen Artikel]
```

---

## Catatan

- Alur mood tracking & asesmen berada **di balik login** (akun diperlukan; data asli untuk reservasi).
- Semua halaman yang memerlukan otorisasi divalidasi ulang di backend (RBAC).

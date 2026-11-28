-- MindSpace Migration: tambah kolom users.phone (wajib)
-- Untuk DB yang sudah ada (upgrade dari versi lama).
-- Dijalankan di MySQL (XAMPP). Nama DB: mindspace_db

USE mindspace_db;

-- 1. Tambah kolom phone sebagai nullable dulu (agar baris lama bisa di-backfill)
ALTER TABLE users
  ADD COLUMN phone VARCHAR(20) NULL AFTER email;

-- 2. Backfill nomor dummy untuk user lama (08 + id di-pad 9 digit)
UPDATE users
  SET phone = CONCAT('08', LPAD(id, 9, '0'))
  WHERE phone IS NULL OR phone = '';

-- 3. Ubah jadi NOT NULL
ALTER TABLE users
  MODIFY COLUMN phone VARCHAR(20) NOT NULL;

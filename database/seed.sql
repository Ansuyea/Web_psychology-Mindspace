-- MindSpace Seed Data (dummy, untuk pengembangan)
USE mindspace_db;

-- Users (password di-hash dengan bcryptjs; password demo di komentar)
-- user@demo.com   = user12345
-- rina@mindspace.id / andi@mindspace.id = psikolog123
-- admin@mindspace.id = admin12345
INSERT INTO users (name, email, password_hash, role) VALUES
  ('User Demo', 'user@demo.com', '$2b$10$xn6tj0yICZ8CI2JnacEAuu5qtdMQx4eChRCpKJeUf6yG8A1AL9piq', 'user'),
  ('Dr. Rina Puspita', 'rina@mindspace.id', '$2b$10$JeP8guTyEswdI3Khj0sWTuvRbm0hOvlGVwNP3NbbEeCilIwnEyZTW', 'psychologist'),
  ('Andi Pratama', 'andi@mindspace.id', '$2b$10$JeP8guTyEswdI3Khj0sWTuvRbm0hOvlGVwNP3NbbEeCilIwnEyZTW', 'psychologist'),
  ('Admin MindSpace', 'admin@mindspace.id', '$2b$10$//kyUlC4VLBsB9QrZAFOGeTZ5LLBTrD9PASU/6qab.EhWVakFUKn.', 'admin');

-- Psychologists
INSERT INTO psychologists (user_id, bio, license_no) VALUES
  (2, 'Psikolog klinis fokus kecemasan dan stres.', 'PSI-001'),
  (3, 'Psikolog fokus akademik dan pekerjaan.', 'PSI-002');

-- Service areas
INSERT INTO service_areas (name, description) VALUES
  ('Konsultasi umum', 'Kebutuhan konsultasi umum / belum teridentifikasi.'),
  ('Kecemasan', 'Penanganan kecemasan.'),
  ('Stres', 'Manajemen stres dan burnout.'),
  ('Akademik', 'Tekanan akademik dan belajar.'),
  ('Pekerjaan', 'Masalah pekerjaan dan karier.'),
  ('Hubungan', 'Hubungan asmara dan interpersonal.'),
  ('Keluarga', 'Dinamika keluarga.'),
  ('Mood', 'Suasana hati dan kesejahteraan.');

-- Relasi psychologist-areas
INSERT INTO psychologist_service_areas (psychologist_id, service_area_id) VALUES
  (1, 1), (1, 2), (1, 3), (1, 8),
  (2, 1), (2, 4), (2, 5);

-- Jadwal (slot) — tanggal relatif agar selalu tersedia saat pengujian
-- Psikolog 1 = Dr. Rina, Psikolog 2 = Andi
INSERT INTO schedules (psychologist_id, day_offset, start_time, end_time, status) VALUES
  (1, 1, '09:00', '10:00', 'available'),
  (1, 1, '10:00', '11:00', 'available'),
  (1, 2, '14:00', '15:00', 'available'),
  (2, 1, '13:00', '14:00', 'available'),
  (2, 2, '09:00', '10:00', 'available'),
  (2, 3, '11:00', '12:00', 'available');

-- Assessment categories (kategori pemicu dipakai untuk pencocokan psikolog; Bagian A/B/D/E tidak masuk kategori)
INSERT INTO assessment_categories (name, description, sort_order) VALUES
  ('Keluarga', 'Masalah keluarga.', 1),
  ('Percintaan', 'Masalah percintaan.', 2),
  ('Pertemanan', 'Masalah pertemanan.', 3),
  ('Pendidikan', 'Masalah pendidikan.', 4),
  ('Pekerjaan', 'Masalah pekerjaan.', 5),
  ('Kepercayaan diri', 'Masalah kepercayaan diri.', 6),
  ('Lainnya', 'Masalah lainnya.', 7);

-- ============================================================
-- PERTANYAAN ASESMEN (acuan: Docs/pertanyaan.md)
-- ============================================================
-- Bagian A: Kondisi Emosional (1-6) - pilihan
INSERT INTO questions (category_id, question_text, is_required, question_type, sort_order) VALUES
  (NULL, 'Bagaimana perasaan Anda selama beberapa hari terakhir?', 'required', 'multiple_choice', 1),
  (NULL, 'Apakah Anda sering merasa sedih tanpa alasan yang jelas?', 'required', 'multiple_choice', 2),
  (NULL, 'Apakah Anda sering merasa cemas atau khawatir berlebihan?', 'required', 'multiple_choice', 3),
  (NULL, 'Apakah Anda mudah marah atau tersinggung?', 'required', 'multiple_choice', 4),
  (NULL, 'Apakah Anda sering merasa kesepian?', 'required', 'multiple_choice', 5),
  (NULL, 'Apakah Anda merasa kehilangan semangat dalam menjalani aktivitas?', 'required', 'multiple_choice', 6);

-- Bagian B: Kondisi Psikologis (7-12) - Setuju/Netral/Tidak setuju
INSERT INTO questions (category_id, question_text, is_required, question_type, sort_order) VALUES
  (NULL, 'Apakah Anda mengalami kesulitan tidur?', 'required', 'multiple_choice', 7),
  (NULL, 'Apakah Anda sering merasa kelelahan secara mental?', 'required', 'multiple_choice', 8),
  (NULL, 'Apakah Anda mengalami kesulitan berkonsentrasi?', 'required', 'multiple_choice', 9),
  (NULL, 'Apakah Anda sering memikirkan sesuatu secara berlebihan (overthinking)?', 'required', 'multiple_choice', 10),
  (NULL, 'Apakah Anda merasa kurang percaya diri?', 'required', 'multiple_choice', 11),
  (NULL, 'Apakah Anda merasa kesulitan mengendalikan emosi?', 'required', 'multiple_choice', 12);

-- Bagian C: Permasalahan (13-16) - Q13 punya free text ("Masalah lainnya") + "Tidak menjawab"
INSERT INTO questions (category_id, question_text, is_required, question_type, has_free_text, sort_order) VALUES
  (NULL, 'Apa permasalahan utama yang sedang Anda hadapi?', 'required', 'multiple_choice', 1, 13),
  (NULL, 'Sejak kapan Anda mengalami permasalahan tersebut?', 'optional', 'multiple_choice', 0, 14),
  (NULL, 'Seberapa besar permasalahan tersebut memengaruhi kehidupan sehari-hari?', 'optional', 'multiple_choice', 0, 15),
  (NULL, 'Apakah Anda memiliki seseorang untuk berbagi cerita ketika menghadapi masalah?', 'optional', 'multiple_choice', 0, 16);

-- Bagian D: Riwayat Konsultasi (17-19) - Ya/Tidak
INSERT INTO questions (category_id, question_text, is_required, question_type, sort_order) VALUES
  (NULL, 'Apakah Anda pernah melakukan konsultasi dengan psikolog sebelumnya?', 'optional', 'multiple_choice', 17),
  (NULL, 'Apakah Anda pernah mendapatkan bantuan profesional terkait kesehatan mental?', 'optional', 'multiple_choice', 18),
  (NULL, 'Apakah Anda sedang menjalani terapi atau konseling?', 'optional', 'multiple_choice', 19);

-- Bagian E: Harapan Konsultasi (20) - pilihan + "Lainnya" (free text)
INSERT INTO questions (category_id, question_text, is_required, question_type, has_free_text, sort_order) VALUES
  (NULL, 'Apa tujuan utama Anda melakukan konsultasi?', 'optional', 'multiple_choice', 1, 20);

-- ============================================================
-- OPSI JAWABAN
-- ============================================================
-- Q1 (id 1): skala perasaan
INSERT INTO answer_options (question_id, option_text, sort_order) VALUES
  (1, 'Sangat buruk', 1),
  (1, 'Buruk', 2),
  (1, 'Biasa saja', 3),
  (1, 'Baik', 4),
  (1, 'Sangat baik', 5);

-- Q2-Q6 (id 2-6) & Q7-Q12 (id 7-12): skala frekuensi / persetujuan
INSERT INTO answer_options (question_id, option_text, sort_order) VALUES
  (2, 'Selalu', 1), (2, 'Sering', 2), (2, 'Kadang-kadang', 3), (2, 'Jarang', 4), (2, 'Tidak pernah', 5),
  (3, 'Selalu', 1), (3, 'Sering', 2), (3, 'Kadang-kadang', 3), (3, 'Jarang', 4), (3, 'Tidak pernah', 5),
  (4, 'Selalu', 1), (4, 'Sering', 2), (4, 'Kadang-kadang', 3), (4, 'Jarang', 4), (4, 'Tidak pernah', 5),
  (5, 'Selalu', 1), (5, 'Sering', 2), (5, 'Kadang-kadang', 3), (5, 'Jarang', 4), (5, 'Tidak pernah', 5),
  (6, 'Selalu', 1), (6, 'Sering', 2), (6, 'Kadang-kadang', 3), (6, 'Jarang', 4), (6, 'Tidak pernah', 5),
  (7, 'Setuju', 1), (7, 'Netral', 2), (7, 'Tidak setuju', 3),
  (8, 'Setuju', 1), (8, 'Netral', 2), (8, 'Tidak setuju', 3),
  (9, 'Setuju', 1), (9, 'Netral', 2), (9, 'Tidak setuju', 3),
  (10, 'Setuju', 1), (10, 'Netral', 2), (10, 'Tidak setuju', 3),
  (11, 'Setuju', 1), (11, 'Netral', 2), (11, 'Tidak setuju', 3),
  (12, 'Setuju', 1), (12, 'Netral', 2), (12, 'Tidak setuju', 3);

-- Q13 (id 13): permasalahan utama (pilihan + "Masalah lainnya" free text + "Tidak menjawab")
INSERT INTO answer_options (question_id, option_text, sort_order) VALUES
  (13, 'Masalah keluarga', 1),
  (13, 'Masalah percintaan', 2),
  (13, 'Masalah pertemanan', 3),
  (13, 'Masalah pendidikan', 4),
  (13, 'Masalah pekerjaan', 5),
  (13, 'Masalah kepercayaan diri', 6),
  (13, 'Masalah lainnya', 7),
  (13, 'Tidak menjawab', 8);

-- Q14 (id 14): sejak kapan
INSERT INTO answer_options (question_id, option_text, sort_order) VALUES
  (14, 'Beberapa hari', 1),
  (14, 'Beberapa minggu', 2),
  (14, 'Beberapa bulan', 3),
  (14, 'Lebih dari satu tahun', 4);

-- Q15 (id 15): seberapa besar pengaruh
INSERT INTO answer_options (question_id, option_text, sort_order) VALUES
  (15, 'Sangat besar', 1),
  (15, 'Besar', 2),
  (15, 'Sedang', 3),
  (15, 'Kecil', 4),
  (15, 'Tidak memengaruhi', 5);

-- Q16 (id 16): ada orang untuk berbagi
INSERT INTO answer_options (question_id, option_text, sort_order) VALUES
  (16, 'Ya, selalu', 1),
  (16, 'Ya, terkadang', 2),
  (16, 'Tidak ada', 3);

-- Q17-Q19 (id 17-19): Ya/Tidak
INSERT INTO answer_options (question_id, option_text, sort_order) VALUES
  (17, 'Ya', 1), (17, 'Tidak', 2),
  (18, 'Ya', 1), (18, 'Tidak', 2),
  (19, 'Ya', 1), (19, 'Tidak', 2);

-- Q20 (id 20): tujuan konsultasi (pilihan + "Lainnya" free text)
INSERT INTO answer_options (question_id, option_text, sort_order) VALUES
  (20, 'Ingin memahami kondisi diri sendiri', 1),
  (20, 'Ingin mengatasi kecemasan atau stres', 2),
  (20, 'Ingin mengelola emosi', 3),
  (20, 'Ingin meningkatkan kepercayaan diri', 4),
  (20, 'Ingin mendapatkan solusi atas permasalahan', 5),
  (20, 'Ingin bercerita dan didengarkan', 6),
  (20, 'Lainnya', 7);

-- Article categories
INSERT INTO article_categories (name) VALUES
  ('Kecemasan'), ('Gaya hidup'), ('Keluarga'), ('Self-esteem'), ('Pekerjaan'), ('Kesejahteraan');

-- Articles (link web eksternal)
INSERT INTO articles (category_id, title, url, source_name, author) VALUES
  (1, 'Mengenal Kecemasan dan Cara Mengelolanya', 'https://www.verywellmind.com/what-is-anxiety-2795876', 'Verywell Mind', 'Redaksi MindSpace'),
  (2, 'Tidur yang Cukup dan Mood', 'https://www.sleepfoundation.org/mental-health', 'Sleep Foundation', 'Redaksi MindSpace'),
  (3, 'Bicara dengan Orang Tua soal Ekspektasi', 'https://www.verywellmind.com/how-to-talk-to-your-parents-5220012', 'Verywell Mind', 'Redaksi MindSpace');

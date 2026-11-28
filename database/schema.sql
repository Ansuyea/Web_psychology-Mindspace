-- MindSpace Database Schema
-- Dijalankan di MySQL (XAMPP). Nama DB: mindspace_db

CREATE DATABASE IF NOT EXISTS mindspace_db;
USE mindspace_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS mood_logs, reservations, schedules, assessment_summaries,
  assessment_answers, assessment_attempts, answer_options, questions,
  assessment_categories, psychologist_service_areas, service_areas,
  psychologists, articles, article_categories, users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users (user, admin, psikolog)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','psychologist','admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Psychologists
CREATE TABLE psychologists (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  bio TEXT,
  license_no VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Service areas
CREATE TABLE service_areas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT
);

-- 4. Many-to-many psychologist-areas
CREATE TABLE psychologist_service_areas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  psychologist_id INT NOT NULL,
  service_area_id INT NOT NULL,
  FOREIGN KEY (psychologist_id) REFERENCES psychologists(id) ON DELETE CASCADE,
  FOREIGN KEY (service_area_id) REFERENCES service_areas(id) ON DELETE CASCADE
);

-- 5. Assessment categories
CREATE TABLE assessment_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  sort_order INT DEFAULT 0
);

-- 6. Questions
CREATE TABLE questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT,
  question_text TEXT NOT NULL,
  is_required ENUM('required','optional') NOT NULL DEFAULT 'optional',
  question_type ENUM('multiple_choice','text') NOT NULL DEFAULT 'multiple_choice',
  has_free_text TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT DEFAULT 0,
  FOREIGN KEY (category_id) REFERENCES assessment_categories(id) ON DELETE SET NULL
);

-- 7. Answer options
CREATE TABLE answer_options (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question_id INT NOT NULL,
  option_text VARCHAR(255) NOT NULL,
  sort_order INT DEFAULT 0,
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- 8. Assessment attempts
CREATE TABLE assessment_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  status ENUM('in_progress','completed') NOT NULL DEFAULT 'in_progress',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 9. Assessment answers
CREATE TABLE assessment_answers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  attempt_id INT NOT NULL,
  question_id INT NOT NULL,
  answer_option_id INT NULL,
  answer_text TEXT,
  status ENUM('answered','skipped','unsure','prefer_not_to_say') NOT NULL DEFAULT 'answered',
  FOREIGN KEY (attempt_id) REFERENCES assessment_attempts(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  FOREIGN KEY (answer_option_id) REFERENCES answer_options(id) ON DELETE SET NULL
);

-- 10. Assessment summaries
CREATE TABLE assessment_summaries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  attempt_id INT NOT NULL,
  user_id INT NOT NULL,
  summary_text TEXT NOT NULL,
  identified_category_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (attempt_id) REFERENCES assessment_attempts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (identified_category_id) REFERENCES assessment_categories(id) ON DELETE SET NULL
);

-- 11. Schedules
  CREATE TABLE schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    psychologist_id INT NOT NULL,
    day_offset INT NOT NULL DEFAULT 0,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status ENUM('available','booked','blocked') NOT NULL DEFAULT 'available',
    FOREIGN KEY (psychologist_id) REFERENCES psychologists(id) ON DELETE CASCADE
  );

-- 12. Reservations
  CREATE TABLE reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    schedule_id INT NOT NULL UNIQUE,
    psychologist_id INT NOT NULL,
    date DATE NOT NULL,
    status ENUM('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE,
  FOREIGN KEY (psychologist_id) REFERENCES psychologists(id) ON DELETE CASCADE
);

-- 13. Article categories
CREATE TABLE article_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

-- 14. Articles (berisi link web eksternal, bukan konten)
CREATE TABLE articles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT,
  title VARCHAR(255) NOT NULL,
  url VARCHAR(500) NOT NULL,
  source_name VARCHAR(150),
  author VARCHAR(150),
  published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES article_categories(id) ON DELETE SET NULL
);

-- 15. Mood logs
CREATE TABLE mood_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  mood_value TINYINT NOT NULL,
  note TEXT,
  logged_at DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_mood_user_day (user_id, logged_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

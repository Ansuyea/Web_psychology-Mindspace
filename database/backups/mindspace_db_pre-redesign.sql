-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: mindspace_db
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `answer_options`
--

DROP TABLE IF EXISTS `answer_options`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `answer_options` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `question_id` int(11) NOT NULL,
  `option_text` varchar(255) NOT NULL,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `question_id` (`question_id`),
  CONSTRAINT `answer_options_ibfk_1` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=82 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `answer_options`
--

LOCK TABLES `answer_options` WRITE;
/*!40000 ALTER TABLE `answer_options` DISABLE KEYS */;
INSERT INTO `answer_options` VALUES (1,1,'Sangat buruk',1),(2,1,'Buruk',2),(3,1,'Biasa saja',3),(4,1,'Baik',4),(5,1,'Sangat baik',5),(6,2,'Selalu',1),(7,2,'Sering',2),(8,2,'Kadang-kadang',3),(9,2,'Jarang',4),(10,2,'Tidak pernah',5),(11,3,'Selalu',1),(12,3,'Sering',2),(13,3,'Kadang-kadang',3),(14,3,'Jarang',4),(15,3,'Tidak pernah',5),(16,4,'Selalu',1),(17,4,'Sering',2),(18,4,'Kadang-kadang',3),(19,4,'Jarang',4),(20,4,'Tidak pernah',5),(21,5,'Selalu',1),(22,5,'Sering',2),(23,5,'Kadang-kadang',3),(24,5,'Jarang',4),(25,5,'Tidak pernah',5),(26,6,'Selalu',1),(27,6,'Sering',2),(28,6,'Kadang-kadang',3),(29,6,'Jarang',4),(30,6,'Tidak pernah',5),(31,7,'Setuju',1),(32,7,'Netral',2),(33,7,'Tidak setuju',3),(34,8,'Setuju',1),(35,8,'Netral',2),(36,8,'Tidak setuju',3),(37,9,'Setuju',1),(38,9,'Netral',2),(39,9,'Tidak setuju',3),(40,10,'Setuju',1),(41,10,'Netral',2),(42,10,'Tidak setuju',3),(43,11,'Setuju',1),(44,11,'Netral',2),(45,11,'Tidak setuju',3),(46,12,'Setuju',1),(47,12,'Netral',2),(48,12,'Tidak setuju',3),(49,13,'Masalah keluarga',1),(50,13,'Masalah percintaan',2),(51,13,'Masalah pertemanan',3),(52,13,'Masalah pendidikan',4),(53,13,'Masalah pekerjaan',5),(54,13,'Masalah kepercayaan diri',6),(55,13,'Masalah lainnya',7),(56,13,'Tidak menjawab',8),(57,14,'Beberapa hari',1),(58,14,'Beberapa minggu',2),(59,14,'Beberapa bulan',3),(60,14,'Lebih dari satu tahun',4),(61,15,'Sangat besar',1),(62,15,'Besar',2),(63,15,'Sedang',3),(64,15,'Kecil',4),(65,15,'Tidak memengaruhi',5),(66,16,'Ya, selalu',1),(67,16,'Ya, terkadang',2),(68,16,'Tidak ada',3),(69,17,'Ya',1),(70,17,'Tidak',2),(71,18,'Ya',1),(72,18,'Tidak',2),(73,19,'Ya',1),(74,19,'Tidak',2),(75,20,'Ingin memahami kondisi diri sendiri',1),(76,20,'Ingin mengatasi kecemasan atau stres',2),(77,20,'Ingin mengelola emosi',3),(78,20,'Ingin meningkatkan kepercayaan diri',4),(79,20,'Ingin mendapatkan solusi atas permasalahan',5),(80,20,'Ingin bercerita dan didengarkan',6),(81,20,'Lainnya',7);
/*!40000 ALTER TABLE `answer_options` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `article_categories`
--

DROP TABLE IF EXISTS `article_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `article_categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `article_categories`
--

LOCK TABLES `article_categories` WRITE;
/*!40000 ALTER TABLE `article_categories` DISABLE KEYS */;
INSERT INTO `article_categories` VALUES (1,'Kecemasan'),(2,'Gaya hidup'),(3,'Keluarga'),(4,'Self-esteem'),(5,'Pekerjaan'),(6,'Kesejahteraan');
/*!40000 ALTER TABLE `article_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `articles`
--

DROP TABLE IF EXISTS `articles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `articles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `category_id` int(11) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `url` varchar(500) NOT NULL,
  `source_name` varchar(150) DEFAULT NULL,
  `author` varchar(150) DEFAULT NULL,
  `published_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `articles_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `article_categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `articles`
--

LOCK TABLES `articles` WRITE;
/*!40000 ALTER TABLE `articles` DISABLE KEYS */;
INSERT INTO `articles` VALUES (1,1,'Mengenal Kecemasan dan Cara Mengelolanya','https://www.verywellmind.com/what-is-anxiety-2795876','Verywell Mind','Redaksi MindSpace','2026-11-17 13:51:53'),(2,2,'Tidur yang Cukup dan Mood','https://www.sleepfoundation.org/mental-health','Sleep Foundation','Redaksi MindSpace','2026-11-17 13:51:53'),(3,3,'Bicara dengan Orang Tua soal Ekspektasi','https://www.verywellmind.com/how-to-talk-to-your-parents-5220012','Verywell Mind','Redaksi MindSpace','2026-11-17 13:51:53');
/*!40000 ALTER TABLE `articles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `assessment_answers`
--

DROP TABLE IF EXISTS `assessment_answers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `assessment_answers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `attempt_id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `answer_option_id` int(11) DEFAULT NULL,
  `answer_text` text DEFAULT NULL,
  `status` enum('answered','skipped','unsure','prefer_not_to_say') NOT NULL DEFAULT 'answered',
  PRIMARY KEY (`id`),
  KEY `attempt_id` (`attempt_id`),
  KEY `question_id` (`question_id`),
  KEY `answer_option_id` (`answer_option_id`),
  CONSTRAINT `assessment_answers_ibfk_1` FOREIGN KEY (`attempt_id`) REFERENCES `assessment_attempts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `assessment_answers_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `assessment_answers_ibfk_3` FOREIGN KEY (`answer_option_id`) REFERENCES `answer_options` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assessment_answers`
--

LOCK TABLES `assessment_answers` WRITE;
/*!40000 ALTER TABLE `assessment_answers` DISABLE KEYS */;
INSERT INTO `assessment_answers` VALUES (1,1,13,53,NULL,'answered'),(2,1,17,57,NULL,'answered'),(3,2,1,3,NULL,'answered'),(4,2,2,8,NULL,'answered'),(5,2,3,13,NULL,'answered'),(6,2,4,18,NULL,'answered'),(7,2,5,23,NULL,'answered'),(8,2,6,29,NULL,'answered'),(9,2,7,33,NULL,'answered'),(10,2,8,34,NULL,'answered'),(11,2,9,38,NULL,'answered'),(12,2,10,42,NULL,'answered'),(13,2,11,44,NULL,'answered'),(14,2,12,48,NULL,'answered'),(15,2,13,50,NULL,'answered'),(16,2,14,58,NULL,'answered'),(17,2,15,63,NULL,'answered'),(18,2,16,67,NULL,'answered'),(19,2,17,70,NULL,'answered'),(20,2,18,72,NULL,'answered'),(21,2,19,74,NULL,'answered'),(22,2,20,75,NULL,'answered');
/*!40000 ALTER TABLE `assessment_answers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `assessment_attempts`
--

DROP TABLE IF EXISTS `assessment_attempts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `assessment_attempts` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `started_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `completed_at` timestamp NULL DEFAULT NULL,
  `status` enum('in_progress','completed') NOT NULL DEFAULT 'in_progress',
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `assessment_attempts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assessment_attempts`
--

LOCK TABLES `assessment_attempts` WRITE;
/*!40000 ALTER TABLE `assessment_attempts` DISABLE KEYS */;
INSERT INTO `assessment_attempts` VALUES (1,5,'2026-11-17 13:52:07','2026-11-17 13:52:07','completed'),(2,1,'2026-11-22 11:27:15','2026-11-22 11:27:15','completed');
/*!40000 ALTER TABLE `assessment_attempts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `assessment_categories`
--

DROP TABLE IF EXISTS `assessment_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `assessment_categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assessment_categories`
--

LOCK TABLES `assessment_categories` WRITE;
/*!40000 ALTER TABLE `assessment_categories` DISABLE KEYS */;
INSERT INTO `assessment_categories` VALUES (1,'Keluarga','Masalah keluarga.',1),(2,'Percintaan','Masalah percintaan.',2),(3,'Pertemanan','Masalah pertemanan.',3),(4,'Pendidikan','Masalah pendidikan.',4),(5,'Pekerjaan','Masalah pekerjaan.',5),(6,'Kepercayaan diri','Masalah kepercayaan diri.',6),(7,'Lainnya','Masalah lainnya.',7);
/*!40000 ALTER TABLE `assessment_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `assessment_summaries`
--

DROP TABLE IF EXISTS `assessment_summaries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `assessment_summaries` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `attempt_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `summary_text` text NOT NULL,
  `identified_category_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `attempt_id` (`attempt_id`),
  KEY `user_id` (`user_id`),
  KEY `identified_category_id` (`identified_category_id`),
  CONSTRAINT `assessment_summaries_ibfk_1` FOREIGN KEY (`attempt_id`) REFERENCES `assessment_attempts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `assessment_summaries_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `assessment_summaries_ibfk_3` FOREIGN KEY (`identified_category_id`) REFERENCES `assessment_categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assessment_summaries`
--

LOCK TABLES `assessment_summaries` WRITE;
/*!40000 ALTER TABLE `assessment_summaries` DISABLE KEYS */;
INSERT INTO `assessment_summaries` VALUES (1,1,5,'Informasi awal yang kamu bagikan menunjukkan bahwa hal yang paling ingin kamu bahas berkaitan dengan pekerjaan.',5,'2026-11-17 13:52:07'),(2,2,1,'Informasi awal yang kamu bagikan menunjukkan bahwa hal yang paling ingin kamu bahas berkaitan dengan percintaan.',2,'2026-11-22 11:27:15');
/*!40000 ALTER TABLE `assessment_summaries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mood_logs`
--

DROP TABLE IF EXISTS `mood_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `mood_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `mood_value` tinyint(4) NOT NULL,
  `note` text DEFAULT NULL,
  `logged_at` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_mood_user_day` (`user_id`,`logged_at`),
  CONSTRAINT `mood_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mood_logs`
--

LOCK TABLES `mood_logs` WRITE;
/*!40000 ALTER TABLE `mood_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `mood_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `psychologist_service_areas`
--

DROP TABLE IF EXISTS `psychologist_service_areas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `psychologist_service_areas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `psychologist_id` int(11) NOT NULL,
  `service_area_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `psychologist_id` (`psychologist_id`),
  KEY `service_area_id` (`service_area_id`),
  CONSTRAINT `psychologist_service_areas_ibfk_1` FOREIGN KEY (`psychologist_id`) REFERENCES `psychologists` (`id`) ON DELETE CASCADE,
  CONSTRAINT `psychologist_service_areas_ibfk_2` FOREIGN KEY (`service_area_id`) REFERENCES `service_areas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `psychologist_service_areas`
--

LOCK TABLES `psychologist_service_areas` WRITE;
/*!40000 ALTER TABLE `psychologist_service_areas` DISABLE KEYS */;
INSERT INTO `psychologist_service_areas` VALUES (1,1,1),(2,1,2),(3,1,3),(4,1,8),(5,2,1),(6,2,4),(7,2,5);
/*!40000 ALTER TABLE `psychologist_service_areas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `psychologists`
--

DROP TABLE IF EXISTS `psychologists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `psychologists` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `bio` text DEFAULT NULL,
  `license_no` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `psychologists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `psychologists`
--

LOCK TABLES `psychologists` WRITE;
/*!40000 ALTER TABLE `psychologists` DISABLE KEYS */;
INSERT INTO `psychologists` VALUES (1,2,'Psikolog klinis fokus kecemasan dan stres.','PSI-001','2026-11-17 13:51:52','2026-11-17 13:51:52'),(2,3,'Psikolog fokus akademik dan pekerjaan.','PSI-002','2026-11-17 13:51:52','2026-11-17 13:51:52');
/*!40000 ALTER TABLE `psychologists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `questions`
--

DROP TABLE IF EXISTS `questions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `questions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `category_id` int(11) DEFAULT NULL,
  `question_text` text NOT NULL,
  `is_required` enum('required','optional') NOT NULL DEFAULT 'optional',
  `question_type` enum('multiple_choice','text') NOT NULL DEFAULT 'multiple_choice',
  `has_free_text` tinyint(1) NOT NULL DEFAULT 0,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `questions_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `assessment_categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `questions`
--

LOCK TABLES `questions` WRITE;
/*!40000 ALTER TABLE `questions` DISABLE KEYS */;
INSERT INTO `questions` VALUES (1,NULL,'Bagaimana perasaan Anda selama beberapa hari terakhir?','required','multiple_choice',0,1),(2,NULL,'Apakah Anda sering merasa sedih tanpa alasan yang jelas?','required','multiple_choice',0,2),(3,NULL,'Apakah Anda sering merasa cemas atau khawatir berlebihan?','required','multiple_choice',0,3),(4,NULL,'Apakah Anda mudah marah atau tersinggung?','required','multiple_choice',0,4),(5,NULL,'Apakah Anda sering merasa kesepian?','required','multiple_choice',0,5),(6,NULL,'Apakah Anda merasa kehilangan semangat dalam menjalani aktivitas?','required','multiple_choice',0,6),(7,NULL,'Apakah Anda mengalami kesulitan tidur?','required','multiple_choice',0,7),(8,NULL,'Apakah Anda sering merasa kelelahan secara mental?','required','multiple_choice',0,8),(9,NULL,'Apakah Anda mengalami kesulitan berkonsentrasi?','required','multiple_choice',0,9),(10,NULL,'Apakah Anda sering memikirkan sesuatu secara berlebihan (overthinking)?','required','multiple_choice',0,10),(11,NULL,'Apakah Anda merasa kurang percaya diri?','required','multiple_choice',0,11),(12,NULL,'Apakah Anda merasa kesulitan mengendalikan emosi?','required','multiple_choice',0,12),(13,NULL,'Apa permasalahan utama yang sedang Anda hadapi?','required','multiple_choice',1,13),(14,NULL,'Sejak kapan Anda mengalami permasalahan tersebut?','optional','multiple_choice',0,14),(15,NULL,'Seberapa besar permasalahan tersebut memengaruhi kehidupan sehari-hari?','optional','multiple_choice',0,15),(16,NULL,'Apakah Anda memiliki seseorang untuk berbagi cerita ketika menghadapi masalah?','optional','multiple_choice',0,16),(17,NULL,'Apakah Anda pernah melakukan konsultasi dengan psikolog sebelumnya?','optional','multiple_choice',0,17),(18,NULL,'Apakah Anda pernah mendapatkan bantuan profesional terkait kesehatan mental?','optional','multiple_choice',0,18),(19,NULL,'Apakah Anda sedang menjalani terapi atau konseling?','optional','multiple_choice',0,19),(20,NULL,'Apa tujuan utama Anda melakukan konsultasi?','optional','multiple_choice',1,20);
/*!40000 ALTER TABLE `questions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reservations`
--

DROP TABLE IF EXISTS `reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `reservations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `schedule_id` int(11) NOT NULL,
  `psychologist_id` int(11) NOT NULL,
  `date` date NOT NULL,
  `status` enum('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `schedule_id` (`schedule_id`),
  KEY `user_id` (`user_id`),
  KEY `psychologist_id` (`psychologist_id`),
  CONSTRAINT `reservations_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reservations_ibfk_2` FOREIGN KEY (`schedule_id`) REFERENCES `schedules` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reservations_ibfk_3` FOREIGN KEY (`psychologist_id`) REFERENCES `psychologists` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reservations`
--

LOCK TABLES `reservations` WRITE;
/*!40000 ALTER TABLE `reservations` DISABLE KEYS */;
INSERT INTO `reservations` VALUES (1,5,1,1,'2026-11-18','cancelled','2026-11-17 13:52:07');
/*!40000 ALTER TABLE `reservations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `schedules`
--

DROP TABLE IF EXISTS `schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `schedules` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `psychologist_id` int(11) NOT NULL,
  `day_offset` int(11) NOT NULL DEFAULT 0,
  `date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `status` enum('available','booked','blocked') NOT NULL DEFAULT 'available',
  PRIMARY KEY (`id`),
  KEY `psychologist_id` (`psychologist_id`),
  CONSTRAINT `schedules_ibfk_1` FOREIGN KEY (`psychologist_id`) REFERENCES `psychologists` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `schedules`
--

LOCK TABLES `schedules` WRITE;
/*!40000 ALTER TABLE `schedules` DISABLE KEYS */;
INSERT INTO `schedules` VALUES (1,1,-4,'2026-11-18','09:00:00','10:00:00','available'),(2,1,-4,'2026-11-18','10:00:00','11:00:00','available'),(3,1,-3,'2026-11-19','14:00:00','15:00:00','available'),(4,2,-4,'2026-11-18','13:00:00','14:00:00','available'),(5,2,-3,'2026-11-19','09:00:00','10:00:00','available'),(6,2,-2,'2026-11-20','11:00:00','12:00:00','available');
/*!40000 ALTER TABLE `schedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_areas`
--

DROP TABLE IF EXISTS `service_areas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `service_areas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_areas`
--

LOCK TABLES `service_areas` WRITE;
/*!40000 ALTER TABLE `service_areas` DISABLE KEYS */;
INSERT INTO `service_areas` VALUES (1,'Konsultasi umum','Kebutuhan konsultasi umum / belum teridentifikasi.'),(2,'Kecemasan','Penanganan kecemasan.'),(3,'Stres','Manajemen stres dan burnout.'),(4,'Akademik','Tekanan akademik dan belajar.'),(5,'Pekerjaan','Masalah pekerjaan dan karier.'),(6,'Hubungan','Hubungan asmara dan interpersonal.'),(7,'Keluarga','Dinamika keluarga.'),(8,'Mood','Suasana hati dan kesejahteraan.');
/*!40000 ALTER TABLE `service_areas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('user','psychologist','admin') NOT NULL DEFAULT 'user',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'User Demo','user@demo.com','$2b$10$xn6tj0yICZ8CI2JnacEAuu5qtdMQx4eChRCpKJeUf6yG8A1AL9piq','user','2026-11-17 13:51:52','2026-11-17 13:51:52'),(2,'Dr. Rina Puspita','rina@mindspace.id','$2b$10$JeP8guTyEswdI3Khj0sWTuvRbm0hOvlGVwNP3NbbEeCilIwnEyZTW','psychologist','2026-11-17 13:51:52','2026-11-17 13:51:52'),(3,'Andi Pratama','andi@mindspace.id','$2b$10$JeP8guTyEswdI3Khj0sWTuvRbm0hOvlGVwNP3NbbEeCilIwnEyZTW','psychologist','2026-11-17 13:51:52','2026-11-17 13:51:52'),(4,'Admin MindSpace','admin@mindspace.id','$2b$10$//kyUlC4VLBsB9QrZAFOGeTZ5LLBTrD9PASU/6qab.EhWVakFUKn.','admin','2026-11-17 13:51:52','2026-11-17 13:51:52'),(5,'Uji Baru','uji@demo.com','$2b$10$rlM4zFmrOSWKfkD4gNeIkeWrLy/2SeudpbYrBJSR/KdVAJfaZ7FCO','user','2026-11-17 13:52:06','2026-11-17 13:52:06');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-24 20:57:13

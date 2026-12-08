-- Database Schema for Dukcapil Web Quiz Application
-- MySQL 8.x

CREATE DATABASE IF NOT EXISTS quiz_app
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE quiz_app;

-- 4.1 users
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nik VARCHAR(16) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  no_whatsapp VARCHAR(20) NOT NULL,
  password VARCHAR(255) NOT NULL DEFAULT '',
  role ENUM('peserta', 'admin') NOT NULL DEFAULT 'peserta',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_nama (nama)
) ENGINE=InnoDB;

-- 4.2 quizzes
CREATE TABLE IF NOT EXISTS quizzes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(150) NOT NULL,
  deskripsi TEXT,
  durasi_detik INT NOT NULL DEFAULT 300,
  jumlah_soal INT NOT NULL DEFAULT 5,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_quizzes_active (is_active)
) ENGINE=InnoDB;

-- 4.3 questions
CREATE TABLE IF NOT EXISTS questions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  quiz_id BIGINT UNSIGNED NOT NULL,
  pertanyaan TEXT NOT NULL,
  opsi_a TEXT NOT NULL,
  opsi_b TEXT NOT NULL,
  opsi_c TEXT NOT NULL,
  opsi_d TEXT NOT NULL,
  jawaban_benar ENUM('A', 'B', 'C', 'D') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_questions_quiz
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
    ON DELETE CASCADE,
  INDEX idx_questions_quiz_id (quiz_id)
) ENGINE=InnoDB;

-- 4.4 quiz_attempts
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  quiz_id BIGINT UNSIGNED NOT NULL,
  started_at DATETIME NOT NULL,
  finished_at DATETIME NULL,
  score INT NOT NULL DEFAULT 0,
  status ENUM('in_progress', 'finished', 'expired') NOT NULL DEFAULT 'in_progress',
  CONSTRAINT fk_attempts_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_attempts_quiz
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
    ON DELETE CASCADE,
  INDEX idx_attempts_user_quiz (user_id, quiz_id),
  INDEX idx_attempts_status_score (status, score)
) ENGINE=InnoDB;

-- 4.5 quiz_answers
CREATE TABLE IF NOT EXISTS quiz_answers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  attempt_id BIGINT UNSIGNED NOT NULL,
  question_id BIGINT UNSIGNED NOT NULL,
  jawaban_dipilih ENUM('A', 'B', 'C', 'D') NULL,
  is_benar BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_answers_attempt
    FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_answers_question
    FOREIGN KEY (question_id) REFERENCES questions(id)
    ON DELETE CASCADE,
  UNIQUE KEY uq_attempt_question (attempt_id, question_id)
) ENGINE=InnoDB;

-- 4.6 doorprize_prizes
CREATE TABLE IF NOT EXISTS doorprize_prizes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(150) NOT NULL,
  warna VARCHAR(20) NOT NULL DEFAULT '#FFD84D',
  stok INT NULL DEFAULT NULL,
  urutan INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_doorprize_active_urutan (is_active, urutan)
) ENGINE=InnoDB;

-- 4.7 doorprize_spins
CREATE TABLE IF NOT EXISTS doorprize_spins (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  prize_id BIGINT UNSIGNED NULL,
  nama VARCHAR(150) NOT NULL,
  warna VARCHAR(20) NOT NULL DEFAULT '#FFD84D',
  spin_date DATE NOT NULL,
  spun_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_doorprize_spins_prize
    FOREIGN KEY (prize_id) REFERENCES doorprize_prizes(id)
    ON DELETE SET NULL,
  INDEX idx_doorprize_spins_date (spin_date, id)
) ENGINE=InnoDB;

-- 4.8 ranking_raffle_prizes
CREATE TABLE IF NOT EXISTS ranking_raffle_prizes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(150) NOT NULL,
  kuota INT NOT NULL DEFAULT 1,
  urutan INT NOT NULL DEFAULT 1,
  warna VARCHAR(20) NOT NULL DEFAULT '#FFD84D',
  ikon VARCHAR(40) NOT NULL DEFAULT 'gift',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_raffle_prizes_urutan (urutan, id)
) ENGINE=InnoDB;

-- 4.9 ranking_raffle_winners
CREATE TABLE IF NOT EXISTS ranking_raffle_winners (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  prize_id BIGINT UNSIGNED NOT NULL,
  quiz_id BIGINT UNSIGNED NULL DEFAULT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  rank_number INT NOT NULL,
  nik VARCHAR(16) NOT NULL,
  nama VARCHAR(100) NOT NULL,
  no_whatsapp VARCHAR(20) NOT NULL,
  skor_tertinggi INT NOT NULL DEFAULT 0,
  waktu_tercepat INT NULL DEFAULT NULL,
  status ENUM('won', 'forfeited') NOT NULL DEFAULT 'won',
  won_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_raffle_winners_prize
    FOREIGN KEY (prize_id) REFERENCES ranking_raffle_prizes(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_raffle_winners_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  UNIQUE KEY uq_raffle_winner_user (user_id),
  INDEX idx_raffle_winners_prize_status (prize_id, status)
) ENGINE=InnoDB;

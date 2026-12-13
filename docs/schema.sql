-- Nusantara Quest: skema MySQL 8
CREATE DATABASE IF NOT EXISTS nusantara_quest CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nusantara_quest;

-- Akun induk: orang tua (role=parent) atau remaja 13-17 yang daftar sendiri (role=teen).
-- Anak di bawah 13 TIDAK punya baris di sini; mereka hanya punya profil di bawah akun orang tua.
CREATE TABLE users (
  id                 BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email              VARCHAR(255) NOT NULL UNIQUE,
  password_hash      VARCHAR(255) NOT NULL,            -- argon2id, bukan SHA-256
  role               ENUM('parent','teen') NOT NULL,
  birth_year         SMALLINT UNSIGNED NOT NULL,       -- tahun saja, bukan tanggal lengkap
  email_verified_at  DATETIME NULL,
  terms_accepted_at  DATETIME NOT NULL,                -- bukti persetujuan orang tua
  created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Profil pemain. Remaja: 1 profil (tanpa secret). Orang tua: sampai 6 profil anak.
CREATE TABLE profiles (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       BIGINT UNSIGNED NOT NULL,
  nickname      VARCHAR(16) NOT NULL,                  -- bukan nama asli
  avatar        VARCHAR(8) NOT NULL,
  is_child      TINYINT(1) NOT NULL DEFAULT 1,
  secret_kind   ENUM('pics','text') NULL,
  secret_hash   VARCHAR(255) NULL,                     -- argon2id dari 3 gambar / teks
  failed_tries  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  locked_until  DATETIME NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_nick (user_id, nickname),
  CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Progres game per profil (pengganti src/save.ts yang memakai localStorage).
CREATE TABLE progress (
  profile_id  BIGINT UNSIGNED PRIMARY KEY,
  data        JSON NOT NULL,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_progress_profile FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Token sekali pakai (verifikasi email, reset sandi) dan sesi. Simpan HASH-nya, bukan token asli.
CREATE TABLE auth_tokens (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT UNSIGNED NOT NULL,
  profile_id  BIGINT UNSIGNED NULL,                    -- profil aktif pada sesi ini
  token_hash  CHAR(64) NOT NULL UNIQUE,                -- SHA-256 dari token acak
  purpose     ENUM('verify','reset','session') NOT NULL,
  unlocked_until DATETIME NULL,                        -- gerbang orang tua (5 menit)
  expires_at  DATETIME NOT NULL,
  used_at     DATETIME NULL,
  INDEX idx_tokens_user (user_id),
  CONSTRAINT fk_token_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_token_profile FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE SET NULL
) ENGINE=InnoDB;

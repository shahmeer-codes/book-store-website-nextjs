-- ============================================================
-- BookVault Database Schema
-- Database: Library_Management_System
-- Run this manually in MySQL if tables don't exist yet.
-- All tables use CREATE TABLE IF NOT EXISTS for safety.
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  clerk_id    VARCHAR(255) UNIQUE NOT NULL,
  name        VARCHAR(255),
  email       VARCHAR(255),
  avatar_url  TEXT,
  role        ENUM('user','store_owner','admin') DEFAULT 'user',
  is_active   TINYINT(1) DEFAULT 1,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_clerk_id (clerk_id),
  INDEX idx_role (role)
);

CREATE TABLE IF NOT EXISTS stores (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  owner_id    INT NOT NULL,
  name        VARCHAR(255) NOT NULL,
  description TEXT,
  logo        TEXT,
  banner      TEXT,
  is_verified TINYINT(1) DEFAULT 0,
  tags        JSON,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_owner (owner_id)
);

CREATE TABLE IF NOT EXISTS books (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  store_id     INT NOT NULL,
  title        VARCHAR(255) NOT NULL,
  author       VARCHAR(255),
  description  TEXT,
  price        DECIMAL(10,2) DEFAULT 0.00,
  category     VARCHAR(100),
  cover_image  TEXT,
  type         ENUM('physical','ebook') DEFAULT 'physical',
  stock        INT DEFAULT 0,
  rating       DECIMAL(3,2) DEFAULT 0.00,
  review_count INT DEFAULT 0,
  is_featured  TINYINT(1) DEFAULT 0,
  is_trending  TINYINT(1) DEFAULT 0,
  tags         JSON,
  published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
  INDEX idx_store (store_id),
  INDEX idx_type (type),
  INDEX idx_category (category),
  INDEX idx_published (published_at)
);

CREATE TABLE IF NOT EXISTS ebooks (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  book_id        INT UNIQUE NOT NULL,
  total_chapters INT DEFAULT 0,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chapters (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  ebook_id       INT NOT NULL,
  chapter_number INT NOT NULL,
  title          VARCHAR(255),
  summary        TEXT,
  pdf_url        TEXT,
  duration       VARCHAR(50),
  UNIQUE KEY uniq_chapter (ebook_id, chapter_number),
  FOREIGN KEY (ebook_id) REFERENCES ebooks(id) ON DELETE CASCADE,
  INDEX idx_ebook (ebook_id)
);

CREATE TABLE IF NOT EXISTS wishlist (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  book_id    INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_wish (user_id, book_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  INDEX idx_user (user_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  book_id    INT NOT NULL,
  user_id    INT NOT NULL,
  content    TEXT NOT NULL,
  rating     INT DEFAULT 5,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_book (book_id),
  INDEX idx_user (user_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  type       VARCHAR(50),
  title      VARCHAR(255),
  message    TEXT,
  is_read    TINYINT(1) DEFAULT 0,
  book_id    INT,
  store_id   INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_read (is_read)
);

-- ============================================================
-- IMPORTANT: Set admin role in Clerk publicMetadata:
--   { "role": "admin" }
-- This is how the middleware and API routes detect admins.
-- ============================================================

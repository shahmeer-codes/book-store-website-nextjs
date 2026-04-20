-- ============================================================
-- BookVault Database Schema  (canonical — matches all API routes)
-- Database: Library_Management_System
-- Run this in MySQL Workbench or CLI to initialise tables.
-- All statements use CREATE TABLE IF NOT EXISTS for safety.
-- ============================================================

-- 1. USERS (synced from Clerk)
CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  clerk_id   VARCHAR(255) UNIQUE NOT NULL,
  name       VARCHAR(255),
  email      VARCHAR(255),
  avatar_url TEXT,
  role       ENUM('user','store_owner','admin') DEFAULT 'user',
  is_active  BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_clerk_id (clerk_id),
  INDEX idx_role     (role)
);

-- 2. STORES
CREATE TABLE IF NOT EXISTS stores (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  owner_id    INT,
  name        VARCHAR(255),
  description TEXT,
  logo        TEXT,
  banner      TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  tags        JSON,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_owner_id (owner_id)
);

-- 3. BOOKS
CREATE TABLE IF NOT EXISTS books (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  store_id      INT,
  title         VARCHAR(255),
  author        VARCHAR(255),
  description   TEXT,
  price         DECIMAL(10,2),
  category      VARCHAR(100),
  rating        FLOAT DEFAULT 0,
  cover_image   TEXT,
  type          ENUM('physical'),
  stock         INT DEFAULT 0,
  is_featured   BOOLEAN DEFAULT FALSE,
  is_trending   BOOLEAN DEFAULT FALSE,
  review_count  INT DEFAULT 0,
  tags          JSON,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
  INDEX idx_store_id (store_id),
  INDEX idx_type     (type)
);

-- 4. WISHLIST
CREATE TABLE IF NOT EXISTS wishlist (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT,
  book_id    INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_wish (user_id, book_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
);

-- 7. COMMENTS / REVIEWS
CREATE TABLE IF NOT EXISTS comments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT,
  book_id    INT,
  comment    TEXT,
  rating     INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  INDEX idx_book_id (book_id),
  INDEX idx_user_id (user_id)
);

-- 8. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT,
  message    TEXT,
  is_read    BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_is_read (is_read)
);

-- ============================================================
-- ADMIN SETUP
-- Set role = 'admin' in Clerk Dashboard > Users > publicMetadata:
--   { "role": "admin" }
-- The middleware and all API routes read this claim for access control.
-- ============================================================

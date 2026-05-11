-- TurntUp Concert Ticketing System
-- Database Schema

CREATE DATABASE IF NOT EXISTS turntup;
USE turntup;

-- ============================================
-- TABLE: customers
-- ============================================
CREATE TABLE IF NOT EXISTS customers (
  customer_id     INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100) NOT NULL,
  email           VARCHAR(150) UNIQUE NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  phone           VARCHAR(20),
  aadhaar_last4   VARCHAR(4),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active       BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: admins
-- ============================================
CREATE TABLE IF NOT EXISTS admins (
  admin_id        INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100) NOT NULL,
  email           VARCHAR(150) UNIQUE NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  role            ENUM('super_admin','event_manager') DEFAULT 'event_manager',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: concerts
-- ============================================
CREATE TABLE IF NOT EXISTS concerts (
  concert_id      INT AUTO_INCREMENT PRIMARY KEY,
  artist_name     VARCHAR(150) NOT NULL,
  tour_name       VARCHAR(200),
  venue           VARCHAR(200) NOT NULL,
  city            VARCHAR(100) NOT NULL,
  state           VARCHAR(100) DEFAULT 'Maharashtra',
  concert_date    DATE NOT NULL,
  concert_time    TIME NOT NULL,
  genre           VARCHAR(80),
  description     TEXT,
  banner_url      VARCHAR(500),
  accent_color    VARCHAR(7) DEFAULT '#F5E642',
  status          ENUM('upcoming','ongoing','cancelled','completed') DEFAULT 'upcoming',
  created_by      INT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES admins(admin_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: ticket_tiers
-- ============================================
CREATE TABLE IF NOT EXISTS ticket_tiers (
  tier_id         INT AUTO_INCREMENT PRIMARY KEY,
  concert_id      INT NOT NULL,
  tier_name       ENUM('VIP','Floor','Balcony','Gallery') NOT NULL,
  price           DECIMAL(10,2) NOT NULL,
  total_seats     INT NOT NULL,
  seats_sold      INT DEFAULT 0,
  description     VARCHAR(255),
  perks           TEXT,
  UNIQUE KEY uq_concert_tier (concert_id, tier_name),
  FOREIGN KEY (concert_id) REFERENCES concerts(concert_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: bookings
-- ============================================
CREATE TABLE IF NOT EXISTS bookings (
  booking_id      INT AUTO_INCREMENT PRIMARY KEY,
  booking_ref     VARCHAR(12) UNIQUE NOT NULL,
  customer_id     INT NOT NULL,
  concert_id      INT NOT NULL,
  tier_id         INT NOT NULL,
  quantity        INT NOT NULL DEFAULT 1,
  price_per_ticket DECIMAL(10,2) NOT NULL,
  convenience_fee DECIMAL(10,2) NOT NULL,
  total_amount    DECIMAL(10,2) NOT NULL,
  payment_status  ENUM('pending','paid','refunded','failed') DEFAULT 'paid',
  payment_method  VARCHAR(50) DEFAULT 'card',
  booking_status  ENUM('confirmed','cancelled','used') DEFAULT 'confirmed',
  booked_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  cancelled_at    TIMESTAMP NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (concert_id) REFERENCES concerts(concert_id),
  FOREIGN KEY (tier_id) REFERENCES ticket_tiers(tier_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: transactions
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
  txn_id          INT AUTO_INCREMENT PRIMARY KEY,
  booking_id      INT NOT NULL,
  amount          DECIMAL(10,2) NOT NULL,
  type            ENUM('payment','refund') NOT NULL,
  status          ENUM('success','failed','pending') NOT NULL,
  gateway_ref     VARCHAR(100),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: refresh_tokens
-- ============================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NOT NULL,
  user_type       ENUM('customer','admin') NOT NULL,
  token_hash      VARCHAR(255) NOT NULL,
  expires_at      DATETIME NOT NULL,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Indexes for performance
CREATE INDEX idx_concerts_status ON concerts(status);
CREATE INDEX idx_concerts_date ON concerts(concert_date);
CREATE INDEX idx_bookings_customer ON bookings(customer_id);
CREATE INDEX idx_bookings_concert ON bookings(concert_id);
CREATE INDEX idx_bookings_status ON bookings(booking_status);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id, user_type);

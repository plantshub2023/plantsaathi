-- PlantSaathi auth + cloud-sync schema.
-- Run this once in Hostinger → phpMyAdmin → your database → SQL tab.
--
-- One row per user. The whole garden (plants, locations, wishlist,
-- profile, etc.) is stored as a single JSON blob in `data` — simple
-- last-write-wins sync, no per-entity tables needed at this scale.

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  token         VARCHAR(64)  DEFAULT NULL,
  data          LONGTEXT     DEFAULT NULL,
  created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_token (token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Web Push subscriptions (one row per device per user). The reminder
-- cron (api/send-reminders.php) reads these + the user's plant data to
-- decide who to notify. ON DELETE CASCADE removes a user's subs if the
-- account is ever deleted.
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  endpoint   VARCHAR(500) NOT NULL UNIQUE,
  p256dh     VARCHAR(255) NOT NULL,
  auth       VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

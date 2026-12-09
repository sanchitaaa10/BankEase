-- BankEase Database Schema (MySQL 8+)
CREATE DATABASE IF NOT EXISTS bankease_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE bankease_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('CUSTOMER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS accounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  account_number VARCHAR(20) NOT NULL UNIQUE,
  account_type ENUM('SAVINGS', 'CHECKING') NOT NULL DEFAULT 'SAVINGS',
  balance DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_accounts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_balance_non_negative CHECK (balance >= 0.00),
  INDEX idx_accounts_user_id (user_id),
  INDEX idx_accounts_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference_id VARCHAR(64) NOT NULL UNIQUE,
  sender_account_id INT NULL,
  receiver_account_id INT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  transaction_type ENUM('DEBIT', 'CREDIT') NOT NULL,
  description VARCHAR(255) NOT NULL DEFAULT '',
  status ENUM('SUCCESS', 'FAILED', 'PENDING') NOT NULL DEFAULT 'SUCCESS',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tx_sender FOREIGN KEY (sender_account_id) REFERENCES accounts(id) ON DELETE SET NULL,
  CONSTRAINT fk_tx_receiver FOREIGN KEY (receiver_account_id) REFERENCES accounts(id) ON DELETE SET NULL,
  CONSTRAINT chk_tx_amount_positive CHECK (amount > 0.00),
  INDEX idx_tx_sender (sender_account_id),
  INDEX idx_tx_receiver (receiver_account_id),
  INDEX idx_tx_type (transaction_type),
  INDEX idx_tx_status (status),
  INDEX idx_tx_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transfer_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  idempotency_key VARCHAR(128) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  reference_id VARCHAR(64) NOT NULL,
  request_status ENUM('PROCESSING', 'COMPLETED', 'FAILED') NOT NULL DEFAULT 'PROCESSING',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_tr_user_id (user_id),
  INDEX idx_tr_reference_id (reference_id)
) ENGINE=InnoDB;

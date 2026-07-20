-- =========================================================
-- DIGITAL QUEUE MANAGEMENT SYSTEM (DQMS)
-- Database Schema + Seed Data
-- =========================================================

CREATE DATABASE IF NOT EXISTS dqms;
USE dqms;

-- ---------------------------------------------------------
-- TABLE: users
-- ---------------------------------------------------------
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(15),
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- TABLE: organizations
-- ---------------------------------------------------------
CREATE TABLE organizations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(50) NOT NULL,
  description TEXT,
  address VARCHAR(255),
  city VARCHAR(100),
  image_url VARCHAR(255),
  opening_time TIME,
  closing_time TIME,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- TABLE: services
-- ---------------------------------------------------------
CREATE TABLE services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  organization_id INT NOT NULL,
  service_name VARCHAR(150) NOT NULL,
  description TEXT,
  avg_service_time_minutes INT NOT NULL DEFAULT 5,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- TABLE: queues
-- ---------------------------------------------------------
CREATE TABLE queues (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  organization_id INT NOT NULL,
  service_id INT NOT NULL,
  token_number INT NOT NULL,
  status ENUM('waiting', 'serving', 'completed', 'skipped', 'cancelled') NOT NULL DEFAULT 'waiting',
  queue_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- TABLE: queue_counters
-- ---------------------------------------------------------
CREATE TABLE queue_counters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  organization_id INT NOT NULL,
  service_id INT NOT NULL,
  queue_date DATE NOT NULL,
  last_token_number INT NOT NULL DEFAULT 0,
  UNIQUE KEY unique_counter (organization_id, service_id, queue_date),
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
);

-- =========================================================
-- SEED DATA
-- =========================================================

-- Default admin account
-- Email: admin@dqms.com
-- Password: Admin@123   (already bcrypt-hashed below, cost factor 10)
INSERT INTO users (name, email, password, phone, role) VALUES
('System Admin', 'admin@dqms.com', '$2b$10$31.H25OyUUOA1JjR6YTLOOFhwRzNV0DUEfvjayb6ItY9.svdlWSY.', '9999999999', 'admin');

-- Sample organizations
INSERT INTO organizations (name, category, description, address, city, image_url, opening_time, closing_time) VALUES
('City General Hospital', 'Hospital', 'Multi-specialty hospital offering OPD and diagnostic services.', 'MG Road', 'Hyderabad', 'hospital.jpg', '09:00:00', '18:00:00'),
('National Trust Bank', 'Bank', 'Full-service bank branch for deposits, withdrawals, and loans.', 'Banjara Hills', 'Hyderabad', 'bank.jpg', '10:00:00', '16:00:00'),
('District Government Office', 'Government Office', 'Handles certificates, ID proofs, and public grievances.', 'Secretariat Road', 'Hyderabad', 'govt.jpg', '10:00:00', '17:00:00');

-- Sample services for City General Hospital (id = 1)
INSERT INTO services (organization_id, service_name, description, avg_service_time_minutes) VALUES
(1, 'General OPD', 'General physician consultation', 10),
(1, 'Blood Test', 'Sample collection for lab tests', 5);

-- Sample services for National Trust Bank (id = 2)
INSERT INTO services (organization_id, service_name, description, avg_service_time_minutes) VALUES
(2, 'Cash Deposit/Withdrawal', 'Over-the-counter cash transactions', 5),
(2, 'Loan Enquiry Desk', 'New loan applications and enquiries', 15);

-- Sample services for District Government Office (id = 3)
INSERT INTO services (organization_id, service_name, description, avg_service_time_minutes) VALUES
(3, 'Certificate Issuance', 'Income, caste, and residence certificates', 10),
(3, 'Grievance Redressal', 'Public complaint registration', 8);

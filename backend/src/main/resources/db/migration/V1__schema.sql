-- =============================================================================
-- SplitGo Complete Schema & Baseline Migration
-- =============================================================================

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone_number VARCHAR(30),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trips Table
CREATE TABLE IF NOT EXISTS trips (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  description TEXT,
  currency_code CHAR(3) NOT NULL DEFAULT 'INR',
  created_by BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  source VARCHAR(255),
  destination VARCHAR(255),
  travel_date DATE,
  travel_time TIME,
  trip_type VARCHAR(50),
  seats_needed INTEGER,
  status VARCHAR(50) DEFAULT 'Open'
);

-- Trip Participants Table
CREATE TABLE IF NOT EXISTS trip_participants (
  id BIGSERIAL PRIMARY KEY,
  trip_id BIGINT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  participant_role VARCHAR(40) NOT NULL DEFAULT 'member',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (trip_id, user_id)
);

-- Fare Data Table
CREATE TABLE IF NOT EXISTS fare_data (
  id BIGSERIAL PRIMARY KEY,
  trip_id BIGINT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  paid_by BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL,
  note VARCHAR(255),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trip Messages Table (Real-time in-app chats)
CREATE TABLE IF NOT EXISTS trip_messages (
  id BIGSERIAL PRIMARY KEY,
  trip_id BIGINT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  sender_name VARCHAR(120) NOT NULL,
  message_text TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- No demo/sample data should be pre-seeded in production migrations.
-- This migration creates schema only. All data must be provided by users
-- via application APIs or explicit admin imports.
-- -----------------------------------------------------------------------------
-- -----------------------------------------------------------------------------
-- Merged extra maintenance and configuration steps (V2..V5)
-- NOTE: This file now includes the previous cleanup and configuration steps.
-- If you maintain a live DB, review the DELETEs and consider running them
-- only in non-production or during a controlled maintenance window.
-- -----------------------------------------------------------------------------

-- V2: Purge any existing demo/sample data and reset sequences to configured baselines.
-- WARNING: This will DELETE rows from application tables. Intended for controlled environments.
DELETE FROM trip_messages;
DELETE FROM fare_data;
DELETE FROM trip_participants;
DELETE FROM trips;
DELETE FROM users;

-- Reset sequences so next generated IDs follow the baseline pattern
SELECT setval(pg_get_serial_sequence('users', 'id'), 1000);
SELECT setval(pg_get_serial_sequence('trips', 'id'), 2000);
SELECT setval(pg_get_serial_sequence('trip_participants', 'id'), 3000);
SELECT setval(pg_get_serial_sequence('fare_data', 'id'), 4000);
SELECT setval(pg_get_serial_sequence('trip_messages', 'id'), 5000);

-- V3: Create application configuration table and seed default entries
CREATE TABLE IF NOT EXISTS app_config (
  config_key VARCHAR(255) PRIMARY KEY,
  config_value TEXT
);

INSERT INTO app_config (config_key, config_value) VALUES
  ('default.currency', 'INR')
ON CONFLICT (config_key) DO NOTHING;

INSERT INTO app_config (config_key, config_value) VALUES
  ('default.trip.status', 'Open')
ON CONFLICT (config_key) DO NOTHING;

-- V4: Add profile fields to users table
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS upi_id VARCHAR(128),
  ADD COLUMN IF NOT EXISTS college_name VARCHAR(160),
  ADD COLUMN IF NOT EXISTS emergency_contact VARCHAR(128),
  ADD COLUMN IF NOT EXISTS is_student_verified BOOLEAN DEFAULT FALSE;

-- V5: Add external auth UID column to users for mapping external providers
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS external_uid VARCHAR(128);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_external_uid ON users (external_uid);

-- Important: Do not insert fake/demo rows here. Use the application endpoints or
-- a dedicated, non-production-only seed script for testing with synthetic data.

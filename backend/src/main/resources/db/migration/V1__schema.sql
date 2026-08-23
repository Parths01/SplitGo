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
-- Demo Seed Data
-- -----------------------------------------------------------------------------

-- 1. Demo Users
INSERT INTO users (id, full_name, email, phone_number, created_at)
VALUES 
  (1, 'Parth', 'parth@mitwpu.edu.in', '+91 98765 43210', NOW() - INTERVAL '5 days'),
  (2, 'Aarav Sharma', 'aarav.sharma@mitwpu.edu.in', '+91 98234 56789', NOW() - INTERVAL '4 days'),
  (3, 'Sneha Patil', 'sneha.p@mitwpu.edu.in', '+91 97654 32109', NOW() - INTERVAL '3 days'),
  (4, 'Rohan Joshi', 'rohan.joshi@puneuniv.edu.in', '+91 98901 23456', NOW() - INTERVAL '2 days'),
  (5, 'Ananya Desai', 'ananya.d@coep.ac.in', '+91 99887 76655', NOW() - INTERVAL '1 days')
ON CONFLICT (email) DO NOTHING;

-- Fix sequence for users table
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1));

-- 2. Demo Trips
INSERT INTO trips (id, title, description, currency_code, created_by, created_at, source, destination, travel_date, travel_time, trip_type, seats_needed, status)
VALUES 
  (
    1, 
    'Pune Airport (PNQ) Uber XL Split', 
    'Catching flight to Delhi for Hackathon. Sharing Uber XL / Cab from MIT-WPU Kothrud. Plenty of luggage space!', 
    'INR', 
    1, 
    NOW() - INTERVAL '1 day', 
    'MIT-WPU Campus, Kothrud', 
    'Pune International Airport (PNQ)', 
    CURRENT_DATE + INTERVAL '1 day', 
    '05:30:00', 
    'cab', 
    3, 
    'Open'
  ),
  (
    2, 
    'Hinjawadi IT Park Morning Carpool', 
    'Daily tech internship carpool from Kothrud depot to Hinjawadi Phase 1 / Tech Mahindra circle. AC Sedan.', 
    'INR', 
    2, 
    NOW() - INTERVAL '2 days', 
    'Kothrud Stand / Paud Road', 
    'Hinjawadi Phase 1, IT Park', 
    CURRENT_DATE + INTERVAL '1 day', 
    '08:45:00', 
    'car', 
    2, 
    'Open'
  ),
  (
    3, 
    'Lonavala Weekend Chill & Treks', 
    'Weekend road trip in Ertiga SUV. Splitting expressway toll + petrol equally. 4 spots available.', 
    'INR', 
    3, 
    NOW() - INTERVAL '12 hours', 
    'Pune Station / Wakad', 
    'Lonavala Bhushi Dam & Tiger Point', 
    CURRENT_DATE + INTERVAL '3 days', 
    '07:00:00', 
    'suv', 
    4, 
    'Open'
  ),
  (
    4, 
    'Phoenix Marketcity Evening Auto Pool', 
    'Going for shopping & cinema at Phoenix Viman Nagar. Looking for 2 students to share Ola Auto.', 
    'INR', 
    4, 
    NOW() - INTERVAL '3 hours', 
    'MIT-WPU Main Gate', 
    'Phoenix Marketcity, Viman Nagar', 
    CURRENT_DATE, 
    '18:30:00', 
    'auto', 
    2, 
    'Open'
  ),
  (
    5, 
    'Mumbai Dadar Express Ride Share', 
    'Going home for long weekend to Mumbai. AC Cab via Expressway. Dropping at Dadar TT circle.', 
    'INR', 
    5, 
    NOW() - INTERVAL '6 hours', 
    'Bhumkar Chowk, Wakad', 
    'Dadar TT Circle, Mumbai', 
    CURRENT_DATE + INTERVAL '2 days', 
    '06:30:00', 
    'cab', 
    3, 
    'Open'
  )
ON CONFLICT (id) DO NOTHING;

-- Fix sequence for trips table
SELECT setval(pg_get_serial_sequence('trips', 'id'), COALESCE((SELECT MAX(id) FROM trips), 1));

-- 3. Demo Trip Participants
INSERT INTO trip_participants (trip_id, user_id, participant_role, joined_at)
VALUES 
  (1, 1, 'creator', NOW() - INTERVAL '1 day'),
  (1, 2, 'member', NOW() - INTERVAL '18 hours'),
  (2, 2, 'creator', NOW() - INTERVAL '2 days'),
  (2, 3, 'member', NOW() - INTERVAL '1 day'),
  (3, 3, 'creator', NOW() - INTERVAL '12 hours'),
  (3, 1, 'member', NOW() - INTERVAL '8 hours'),
  (3, 4, 'member', NOW() - INTERVAL '5 hours'),
  (4, 4, 'creator', NOW() - INTERVAL '3 hours'),
  (5, 5, 'creator', NOW() - INTERVAL '6 hours')
ON CONFLICT (trip_id, user_id) DO NOTHING;

-- 4. Demo Fare Records
INSERT INTO fare_data (trip_id, paid_by, amount, note, recorded_at)
VALUES 
  (1, 1, 850.00, 'Airport Cab Advance & Tolls', NOW() - INTERVAL '18 hours'),
  (2, 2, 300.00, 'CNG Fuel for Hinjawadi commute', NOW() - INTERVAL '1 day'),
  (3, 3, 2400.00, 'SUV Rental & Mumbai-Pune Expressway Toll', NOW() - INTERVAL '8 hours')
ON CONFLICT DO NOTHING;

-- 5. Demo Trip Messages
INSERT INTO trip_messages (trip_id, sender_name, message_text, sent_at)
VALUES 
  (1, 'Aarav Sharma', 'Hey everyone! I booked the Uber XL from MIT-WPU Kothrud gate for tomorrow morning.', NOW() - INTERVAL '30 mins'),
  (1, 'Sneha Patil', 'Awesome! I will be at the gate by 5:25 AM sharp.', NOW() - INTERVAL '20 mins'),
  (2, 'Rohan Joshi', 'Leaving Kothrud Depot at 8:45 AM sharp tomorrow. AC Sedan ready.', NOW() - INTERVAL '1 hour')
ON CONFLICT DO NOTHING;

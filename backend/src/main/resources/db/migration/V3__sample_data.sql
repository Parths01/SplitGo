-- V3 Sample data for SplitGo demo

-- 1. Insert Demo Users (if not already existing)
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

-- 2. Insert Sample Trips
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

-- 3. Insert Trip Participants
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

-- 4. Insert Sample Fare Records
INSERT INTO fare_data (trip_id, paid_by, amount, note, recorded_at)
VALUES 
  (1, 1, 850.00, 'Airport Cab Advance & Tolls', NOW() - INTERVAL '18 hours'),
  (2, 2, 300.00, 'CNG Fuel for Hinjawadi commute', NOW() - INTERVAL '1 day'),
  (3, 3, 2400.00, 'SUV Rental & Mumbai-Pune Expressway Toll', NOW() - INTERVAL '8 hours')
ON CONFLICT DO NOTHING;

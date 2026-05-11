-- TurntUp Concert Ticketing System
-- Seed Data

USE turntup;

-- ============================================
-- ADMIN (password: Admin@123)
-- bcrypt hash for Admin@123 with 12 rounds
-- ============================================
INSERT INTO admins (name, email, password_hash, role) VALUES
('Super Admin', 'admin@cts.in', '$2b$12$rqr0zeFj.VpsqSetWK1rlepRc87mZJ.fAIoG906E2C03gYDx6E9Za', 'super_admin');

-- ============================================
-- CUSTOMERS (password: Test@123)
-- ============================================
INSERT INTO customers (name, email, password_hash, phone) VALUES
('Test User', 'test@user.com', '$2b$12$KkeRJDKADhBMJxNwMPMdo.vP8znFAp4yPmSKfhc0ay9aoLLsHtaxy', '9876543210'),
('Jane Doe', 'jane@test.com', '$2b$12$KkeRJDKADhBMJxNwMPMdo.vP8znFAp4yPmSKfhc0ay9aoLLsHtaxy', '9876543211');

-- ============================================
-- CONCERTS
-- ============================================
INSERT INTO concerts (artist_name, tour_name, venue, city, state, concert_date, concert_time, genre, description, accent_color, status, created_by) VALUES
('THE WEEKND', 'After Hours Til Dawn', 'Wankhede Stadium', 'Mumbai', 'Maharashtra', '2025-08-15', '20:00:00', 'R&B', 'Experience the electrifying performance of The Weeknd as he brings his globally acclaimed After Hours Til Dawn tour to Mumbai. Prepare for a night of mesmerizing vocals, stunning visuals, and unforgettable energy.', '#8B00FF', 'upcoming', 1),
('COLDPLAY', 'Music of the Spheres', 'DY Patil Stadium', 'Navi Mumbai', 'Maharashtra', '2025-09-22', '19:30:00', 'Rock', 'Coldplay returns to India with their spectacular Music of the Spheres World Tour. Get ready for a symphony of lights, confetti, and the biggest anthems in rock history.', '#0077FF', 'upcoming', 1),
('DILJIT DOSANJH', 'Dil-Luminati', 'MMRDA Ground', 'Mumbai', 'Maharashtra', '2025-10-05', '18:00:00', 'Punjabi', 'The king of Punjabi pop brings his record-breaking Dil-Luminati tour to Mumbai. An explosive blend of bhangra beats, electrifying energy, and Diljit''s unmatchable charisma.', '#FF6B00', 'upcoming', 1),
('ARIJIT SINGH', 'Live in Concert', 'NSCI Dome', 'Mumbai', 'Maharashtra', '2025-11-12', '19:00:00', 'Bollywood', 'India''s most beloved voice, Arijit Singh, performs his greatest hits live. From soulful ballads to high-energy tracks, this is a concert experience that will move your heart.', '#E8003D', 'upcoming', 1),
('MARTIN GARRIX', 'ANIMA Live', 'BKC Grounds', 'Mumbai', 'Maharashtra', '2025-12-31', '22:00:00', 'EDM', 'Ring in the New Year with the world''s #1 DJ. Martin Garrix brings his ANIMA Live experience with mind-blowing drops, laser shows, and non-stop dancing into 2026.', '#00CFFF', 'upcoming', 1),
('PRATEEK KUHAD', 'Cold Mess Tour', 'Mehboob Studio', 'Mumbai', 'Maharashtra', '2026-01-20', '20:30:00', 'Indie', 'An intimate evening with India''s indie darling. Prateek Kuhad performs his heartfelt songs in an acoustic setting that will leave you spellbound.', '#3DB83D', 'upcoming', 1),
('AP DHILLON', 'Brown Munde Tour', 'Dome NSCI', 'Mumbai', 'Maharashtra', '2026-02-08', '19:00:00', 'Punjabi', 'AP Dhillon brings his signature blend of Punjabi hip-hop and R&B to Mumbai. Expect bangers, smooth vibes, and an unforgettable night.', '#FF9500', 'upcoming', 1),
('NUCLEYA', 'Bass Yatra', 'Blue Frog', 'Mumbai', 'Maharashtra', '2026-03-14', '21:00:00', 'Electronic', 'India''s bass music pioneer takes you on a journey through heavy drops and desi beats. The Bass Yatra is a celebration of Indian electronic music at its finest.', '#CC00FF', 'upcoming', 1);

-- ============================================
-- TICKET TIERS
-- ============================================

-- 1. THE WEEKND
INSERT INTO ticket_tiers (concert_id, tier_name, price, total_seats, seats_sold, description, perks) VALUES
(1, 'VIP', 8500.00, 200, 142, 'Front rows with premium viewing & meet-and-greet access', '["Meet & Greet","Premium Viewing","Exclusive Merch","Complimentary Drinks"]'),
(1, 'Floor', 4500.00, 1500, 1120, 'Standing area closest to the stage', '["Close to Stage","Standing Area","Fast Entry"]'),
(1, 'Balcony', 2500.00, 4000, 2800, 'Elevated seating with great stage view', '["Reserved Seating","Elevated View","Food Court Access"]'),
(1, 'Gallery', 1200.00, 8000, 5600, 'General admission with full concert experience', '["General Entry","Full Concert Experience"]');

-- 2. COLDPLAY
INSERT INTO ticket_tiers (concert_id, tier_name, price, total_seats, seats_sold, description, perks) VALUES
(2, 'VIP', 12000.00, 150, 138, 'Ultimate Coldplay experience with backstage tour', '["Backstage Tour","Premium Seating","Signed Poster","Lounge Access"]'),
(2, 'Floor', 6500.00, 1200, 980, 'Standing area with LED wristband included', '["LED Wristband","Close to Stage","Early Entry"]'),
(2, 'Balcony', 3500.00, 5000, 3200, 'Reserved seating with perfect acoustics', '["Reserved Seating","Great Acoustics","Food Court Access"]'),
(2, 'Gallery', 1500.00, 10000, 6000, 'General admission — be part of the spectacle', '["General Entry","LED Wristband"]');

-- 3. DILJIT DOSANJH
INSERT INTO ticket_tiers (concert_id, tier_name, price, total_seats, seats_sold, description, perks) VALUES
(3, 'VIP', 5000.00, 300, 210, 'Premium front section with photo opportunity', '["Photo Opportunity","Premium Section","Priority Entry","Free Merch"]'),
(3, 'Floor', 3000.00, 2000, 1400, 'High-energy standing zone', '["Standing Zone","Close to Stage","Fast Entry"]'),
(3, 'Balcony', 1800.00, 6000, 3600, 'Comfortable seating with full stage view', '["Reserved Seating","Full Stage View"]'),
(3, 'Gallery', 800.00, 12000, 7200, 'General admission at an incredible price', '["General Entry","Full Concert"]');

-- 4. ARIJIT SINGH
INSERT INTO ticket_tiers (concert_id, tier_name, price, total_seats, seats_sold, description, perks) VALUES
(4, 'VIP', 6000.00, 200, 80, 'Exclusive front rows with dinner package', '["Dinner Package","Front Row","Meet Artist","Lounge Access"]'),
(4, 'Floor', 3500.00, 1500, 600, 'Premium standing with great acoustics', '["Great Acoustics","Standing Area","Early Entry"]'),
(4, 'Balcony', 2000.00, 5000, 1500, 'Elevated reserved seating', '["Reserved Seating","Elevated View","Food Available"]'),
(4, 'Gallery', 1000.00, 9000, 2700, 'General admission — feel every note', '["General Entry","Full Experience"]');

-- 5. MARTIN GARRIX
INSERT INTO ticket_tiers (concert_id, tier_name, price, total_seats, seats_sold, description, perks) VALUES
(5, 'VIP', 10000.00, 100, 85, 'NYE VIP with champagne toast & DJ meet', '["Champagne Toast","Meet DJ","VIP Lounge","Priority Entry"]'),
(5, 'Floor', 5500.00, 800, 520, 'Dance floor closest to the booth', '["Close to Booth","Dance Floor","Glow Sticks"]'),
(5, 'Balcony', 3000.00, 3000, 1500, 'Elevated view of the laser show', '["Laser Show View","Reserved Area","Bar Access"]'),
(5, 'Gallery', 1500.00, 6000, 3000, 'General admission for NYE madness', '["General Entry","NYE Countdown","Glow Sticks"]');

-- 6. PRATEEK KUHAD
INSERT INTO ticket_tiers (concert_id, tier_name, price, total_seats, seats_sold, description, perks) VALUES
(6, 'VIP', 3500.00, 50, 32, 'Intimate front row with signed album', '["Signed Album","Front Row","Acoustic Set","Photo Op"]'),
(6, 'Floor', 2000.00, 200, 120, 'Close seating in intimate venue', '["Close Seating","Intimate Setting"]'),
(6, 'Balcony', 1200.00, 400, 180, 'Elevated seating with perfect sound', '["Reserved Seating","Perfect Sound"]'),
(6, 'Gallery', 700.00, 600, 240, 'General admission — cozy concert vibes', '["General Entry","Cozy Vibes"]');

-- 7. AP DHILLON
INSERT INTO ticket_tiers (concert_id, tier_name, price, total_seats, seats_sold, description, perks) VALUES
(7, 'VIP', 7000.00, 180, 108, 'Front section with exclusive merch bundle', '["Merch Bundle","Front Section","Meet & Greet","Priority Entry"]'),
(7, 'Floor', 4000.00, 1000, 600, 'Standing area with high energy', '["High Energy Zone","Standing Area","Early Entry"]'),
(7, 'Balcony', 2200.00, 3500, 1750, 'Comfortable reserved seating', '["Reserved Seating","Comfortable View"]'),
(7, 'Gallery', 1000.00, 7000, 3500, 'General admission — vibe with the crowd', '["General Entry","Full Concert"]');

-- 8. NUCLEYA
INSERT INTO ticket_tiers (concert_id, tier_name, price, total_seats, seats_sold, description, perks) VALUES
(8, 'VIP', 4000.00, 80, 40, 'Front row bass experience with artist meet', '["Artist Meet","Front Row","Bass Zone","Free Drinks"]'),
(8, 'Floor', 2500.00, 400, 200, 'Dance floor for maximum bass impact', '["Dance Floor","Bass Impact","Glow Paint"]'),
(8, 'Balcony', 1500.00, 600, 240, 'Elevated view of the light show', '["Light Show View","Reserved Seating"]'),
(8, 'Gallery', 800.00, 900, 360, 'General admission — feel the bass', '["General Entry","Bass Experience"]');

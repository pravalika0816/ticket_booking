-- =====================================================
-- Smart Geo-Based Ticket Recommendation System Database Schema
-- =====================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS geo_ticket_system;
USE geo_ticket_system;

-- =====================================================
-- Table 1: Users
-- =====================================================
CREATE TABLE IF NOT EXISTS Users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table 2: Locations
-- =====================================================
CREATE TABLE IF NOT EXISTS Locations (
    location_id INT PRIMARY KEY AUTO_INCREMENT,
    city VARCHAR(255) NOT NULL,
    latitude DOUBLE NOT NULL,
    longitude DOUBLE NOT NULL,
    INDEX idx_latitude (latitude),
    INDEX idx_longitude (longitude),
    INDEX idx_lat_long (latitude, longitude)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table 3: Events
-- =====================================================
CREATE TABLE IF NOT EXISTS Events (
    event_id INT PRIMARY KEY AUTO_INCREMENT,
    event_name VARCHAR(255) NOT NULL,
    description TEXT,
    event_date DATETIME NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    location_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (location_id) REFERENCES Locations(location_id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_event_date (event_date),
    INDEX idx_category (category),
    INDEX idx_location_id (location_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table 4: Bookings
-- =====================================================
CREATE TABLE IF NOT EXISTS Bookings (
    booking_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    event_id INT NOT NULL,
    tickets_count INT NOT NULL,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (event_id) REFERENCES Events(event_id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_event_id (event_id),
    INDEX idx_booking_date (booking_date),
    UNIQUE KEY unique_user_event (user_id, event_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table 5: User Preferences
-- =====================================================
CREATE TABLE IF NOT EXISTS User_Preferences (
    pref_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    category VARCHAR(100) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- SAMPLE DATA
-- =====================================================

-- Insert Users
INSERT INTO Users (name, email, password, phone) VALUES
('John Doe', 'john@example.com', 'hashed_password_123', '555-0101'),
('Jane Smith', 'jane@example.com', 'hashed_password_456', '555-0102'),
('Michael Johnson', 'michael@example.com', 'hashed_password_789', '555-0103'),
('Sarah Williams', 'sarah@example.com', 'hashed_password_012', '555-0104'),
('Robert Brown', 'robert@example.com', 'hashed_password_345', '555-0105');

-- Insert Locations
INSERT INTO Locations (city, latitude, longitude) VALUES
('New York', 40.7128, -74.0060),
('Los Angeles', 34.0522, -118.2437),
('Chicago', 41.8781, -87.6298),
('Houston', 29.7604, -95.3698),
('Phoenix', 33.4484, -112.0742),
('San Francisco', 37.7749, -122.4194),
('Seattle', 47.6062, -122.3321),
('Boston', 42.3601, -71.0589),
('Miami', 25.7617, -80.1918),
('Denver', 39.7392, -104.9903);

-- Insert Events
INSERT INTO Events (event_name, description, event_date, price, category, location_id) VALUES
('Jazz Night at Madison Square Garden', 'Live jazz performance by world-renowned musicians', '2026-05-15 19:00:00', 75.00, 'Music', 1),
('Tech Summit 2026', 'Annual technology conference with industry leaders', '2026-06-10 09:00:00', 150.00, 'Technology', 4),
('Beach Volleyball Tournament', 'Exciting beach volleyball competition', '2026-07-20 14:00:00', 25.00, 'Sports', 2),
('Film Festival Opening Ceremony', 'Premier of international films', '2026-08-01 18:00:00', 50.00, 'Entertainment', 3),
('Marathon 2026', 'Annual city marathon', '2026-09-10 06:00:00', 35.00, 'Sports', 5),
('Classical Music Concert', 'Symphony orchestra performance', '2026-05-22 20:00:00', 85.00, 'Music', 6),
('Comic Con West Coast', 'Comic books, gaming, and pop culture', '2026-10-15 10:00:00', 45.00, 'Entertainment', 7),
('Food & Wine Expo', 'Culinary festival with wine tastings', '2026-06-05 17:00:00', 60.00, 'Food', 8),
('Art Exhibition Gala', 'Modern art exhibition opening', '2026-05-28 19:00:00', 95.00, 'Art', 9),
('Winter Sports Festival', 'Skiing and snowboarding competitions', '2026-12-20 08:00:00', 55.00, 'Sports', 10);

-- Insert Bookings
INSERT INTO Bookings (user_id, event_id, tickets_count) VALUES
(1, 1, 2),
(2, 3, 1),
(3, 2, 4),
(4, 5, 3),
(5, 7, 2),
(1, 6, 1),
(2, 4, 2),
(3, 8, 1),
(4, 9, 2),
(5, 10, 1);

-- Insert User Preferences
INSERT INTO User_Preferences (user_id, category) VALUES
(1, 'Music'),
(1, 'Entertainment'),
(2, 'Sports'),
(3, 'Technology'),
(3, 'Music'),
(4, 'Food'),
(4, 'Art'),
(5, 'Sports'),
(5, 'Entertainment'),
(1, 'Food');

-- =====================================================
-- GEO-BASED QUERIES
-- =====================================================

-- Query 1: Find events within a specific radius (using Haversine formula)
-- This finds all events within 50 km of a given latitude/longitude
-- Replace @user_lat and @user_long with actual coordinates
DELIMITER $$

CREATE PROCEDURE GetNearbyEvents(
    IN p_latitude DOUBLE,
    IN p_longitude DOUBLE,
    IN p_radius_km DOUBLE
)
BEGIN
    SELECT 
        e.event_id,
        e.event_name,
        e.description,
        e.event_date,
        e.price,
        e.category,
        l.city,
        l.latitude,
        l.longitude,
        ROUND(
            6371 * ACOS(
                COS(RADIANS(90 - p_latitude)) * COS(RADIANS(90 - l.latitude)) +
                SIN(RADIANS(90 - p_latitude)) * SIN(RADIANS(90 - l.latitude)) * COS(RADIANS(p_longitude - l.longitude))
            ), 2
        ) AS distance_km
    FROM Events e
    JOIN Locations l ON e.location_id = l.location_id
    WHERE 6371 * ACOS(
        COS(RADIANS(90 - p_latitude)) * COS(RADIANS(90 - l.latitude)) +
        SIN(RADIANS(90 - p_latitude)) * SIN(RADIANS(90 - l.latitude)) * COS(RADIANS(p_longitude - l.longitude))
    ) <= p_radius_km
    ORDER BY distance_km ASC, e.event_date ASC;
END$$

DELIMITER ;

-- Query 2: Find events by category within a radius
DELIMITER $$

CREATE PROCEDURE GetNearbyEventsByCategory(
    IN p_latitude DOUBLE,
    IN p_longitude DOUBLE,
    IN p_radius_km DOUBLE,
    IN p_category VARCHAR(100)
)
BEGIN
    SELECT 
        e.event_id,
        e.event_name,
        e.description,
        e.event_date,
        e.price,
        e.category,
        l.city,
        l.latitude,
        l.longitude,
        ROUND(
            6371 * ACOS(
                COS(RADIANS(90 - p_latitude)) * COS(RADIANS(90 - l.latitude)) +
                SIN(RADIANS(90 - p_latitude)) * SIN(RADIANS(90 - l.latitude)) * COS(RADIANS(p_longitude - l.longitude))
            ), 2
        ) AS distance_km
    FROM Events e
    JOIN Locations l ON e.location_id = l.location_id
    WHERE e.category = p_category
    AND 6371 * ACOS(
        COS(RADIANS(90 - p_latitude)) * COS(RADIANS(90 - l.latitude)) +
        SIN(RADIANS(90 - p_latitude)) * SIN(RADIANS(90 - l.latitude)) * COS(RADIANS(p_longitude - l.longitude))
    ) <= p_radius_km
    ORDER BY distance_km ASC, e.event_date ASC;
END$$

DELIMITER ;

-- Query 3: Get user's booking history with event details
DELIMITER $$

CREATE PROCEDURE GetUserBookingHistory(IN p_user_id INT)
BEGIN
    SELECT 
        b.booking_id,
        b.tickets_count,
        b.booking_date,
        e.event_id,
        e.event_name,
        e.event_date,
        e.price,
        e.category,
        l.city,
        (e.price * b.tickets_count) AS total_amount
    FROM Bookings b
    JOIN Events e ON b.event_id = e.event_id
    JOIN Locations l ON e.location_id = l.location_id
    WHERE b.user_id = p_user_id
    ORDER BY b.booking_date DESC;
END$$

DELIMITER ;

-- Query 4: Get recommended events for a user based on preferences and location
DELIMITER $$

CREATE PROCEDURE GetRecommendedEvents(
    IN p_user_id INT,
    IN p_latitude DOUBLE,
    IN p_longitude DOUBLE,
    IN p_radius_km DOUBLE
)
BEGIN
    SELECT DISTINCT
        e.event_id,
        e.event_name,
        e.description,
        e.event_date,
        e.price,
        e.category,
        l.city,
        l.latitude,
        l.longitude,
        ROUND(
            6371 * ACOS(
                COS(RADIANS(90 - p_latitude)) * COS(RADIANS(90 - l.latitude)) +
                SIN(RADIANS(90 - p_latitude)) * SIN(RADIANS(90 - l.latitude)) * COS(RADIANS(p_longitude - l.longitude))
            ), 2
        ) AS distance_km
    FROM Events e
    JOIN Locations l ON e.location_id = l.location_id
    JOIN User_Preferences up ON e.category = up.category
    WHERE up.user_id = p_user_id
    AND 6371 * ACOS(
        COS(RADIANS(90 - p_latitude)) * COS(RADIANS(90 - l.latitude)) +
        SIN(RADIANS(90 - p_latitude)) * SIN(RADIANS(90 - l.latitude)) * COS(RADIANS(p_longitude - l.longitude))
    ) <= p_radius_km
    AND e.event_date > NOW()
    AND e.event_id NOT IN (
        SELECT event_id FROM Bookings WHERE user_id = p_user_id
    )
    ORDER BY distance_km ASC, e.event_date ASC
    LIMIT 10;
END$$

DELIMITER ;

-- Query 5: Get events with booking statistics
CREATE VIEW EventBookingStats AS
SELECT 
    e.event_id,
    e.event_name,
    e.category,
    l.city,
    e.event_date,
    e.price,
    COUNT(b.booking_id) AS total_bookings,
    SUM(b.tickets_count) AS total_tickets_booked,
    COUNT(DISTINCT b.user_id) AS unique_customers,
    (e.price * SUM(b.tickets_count)) AS total_revenue
FROM Events e
JOIN Locations l ON e.location_id = l.location_id
LEFT JOIN Bookings b ON e.event_id = b.event_id
GROUP BY e.event_id, e.event_name, e.category, l.city, e.event_date, e.price;

-- Query 6: Raw SQL query to find nearby events (without stored procedure)
-- Example: Find events within 100 km of New York (40.7128, -74.0060)
SELECT 
    e.event_id,
    e.event_name,
    e.event_date,
    e.price,
    e.category,
    l.city,
    ROUND(
        6371 * ACOS(
            COS(RADIANS(90 - 40.7128)) * COS(RADIANS(90 - l.latitude)) +
            SIN(RADIANS(90 - 40.7128)) * SIN(RADIANS(90 - l.latitude)) * COS(RADIANS(-74.0060 - l.longitude))
        ), 2
    ) AS distance_km
FROM Events e
JOIN Locations l ON e.location_id = l.location_id
HAVING distance_km <= 100
ORDER BY distance_km ASC;

-- Query 7: Find upcoming events in next 30 days within radius
SELECT 
    e.event_id,
    e.event_name,
    e.event_date,
    e.price,
    e.category,
    l.city,
    l.latitude,
    l.longitude,
    ROUND(
        6371 * ACOS(
            COS(RADIANS(90 - 40.7128)) * COS(RADIANS(90 - l.latitude)) +
            SIN(RADIANS(90 - 40.7128)) * SIN(RADIANS(90 - l.latitude)) * COS(RADIANS(-74.0060 - l.longitude))
        ), 2
    ) AS distance_km,
    DATEDIFF(e.event_date, NOW()) AS days_until_event
FROM Events e
JOIN Locations l ON e.location_id = l.location_id
WHERE e.event_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 30 DAY)
AND 6371 * ACOS(
    COS(RADIANS(90 - 40.7128)) * COS(RADIANS(90 - l.latitude)) +
    SIN(RADIANS(90 - 40.7128)) * SIN(RADIANS(90 - l.latitude)) * COS(RADIANS(-74.0060 - l.longitude))
) <= 100
ORDER BY distance_km ASC, e.event_date ASC;

-- Query 8: Get most popular events by location and category
SELECT 
    l.city,
    e.category,
    e.event_name,
    COUNT(b.booking_id) AS booking_count,
    SUM(b.tickets_count) AS tickets_sold,
    e.price,
    AVG(e.price) AS avg_price_in_category
FROM Events e
JOIN Locations l ON e.location_id = l.location_id
LEFT JOIN Bookings b ON e.event_id = b.event_id
GROUP BY l.city, e.category, e.event_name, e.price
ORDER BY l.city, e.category, booking_count DESC;

-- =====================================================
-- END OF SCHEMA
-- =====================================================

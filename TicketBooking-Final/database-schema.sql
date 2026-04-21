DROP DATABASE IF EXISTS ticket_booking_db;
CREATE DATABASE ticket_booking_db;
USE ticket_booking_db;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    location VARCHAR(255),
    latitude DOUBLE,
    longitude DOUBLE,
    event_date DATETIME NOT NULL,
    available_tickets INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    event_id BIGINT NOT NULL,
    number_of_tickets INT NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Insert realistic events in Tamil Nadu
INSERT INTO events (title, description, location, latitude, longitude, event_date, available_tickets, price, image_url)
VALUES 
('Chennai Super Kings Fan Fest', 'Experience the ultimate IPL fan zone with live screenings and DJ.', 'MA Chidambaram Stadium, Chennai', 13.0628, 80.2793, '2026-05-15 18:00:00', 2000, 500.00, 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&q=80&w=1000'),
('Coimbatore Tech Expo', 'The biggest startup and AI innovation expo in Tamil Nadu.', 'Codissia Trade Fair Complex, Coimbatore', 11.0368, 77.0358, '2026-06-10 09:00:00', 800, 299.99, 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1000'),
('Madurai Meenakshi Cultural Fest', 'Traditional music and dance festival celebrating Tamil culture.', 'Tamukkam Grounds, Madurai', 9.9329, 78.1348, '2026-07-20 18:30:00', 500, 150.00, 'https://images.unsplash.com/photo-1621508654686-809f23ef07a9?auto=format&fit=crop&q=80&w=1000'),
('Trichy Indie Music Night', 'A vibrant night of local indie bands and food stalls.', 'National College Grounds, Trichy', 10.8050, 78.6856, '2026-08-05 19:00:00', 300, 200.00, 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=1000');

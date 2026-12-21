DROP DATABASE IF EXISTS movie_ticket;
CREATE DATABASE movie_ticket
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE movie_ticket;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer'
);

CREATE TABLE movies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  genre VARCHAR(100),
  duration INT,
  poster VARCHAR(255),
  description TEXT,
  status ENUM('now_showing','coming_soon') NOT NULL DEFAULT 'now_showing'
);

CREATE TABLE rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  seat_rows INT NOT NULL,
  seats_per_row INT NOT NULL
);

CREATE TABLE showtimes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  movie_id INT NOT NULL,
  room_id INT NOT NULL,
  start_time DATETIME NOT NULL,
  price INT NOT NULL,
  FOREIGN KEY (movie_id) REFERENCES movies(id),
  FOREIGN KEY (room_id) REFERENCES rooms(id)
);

CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  showtime_id INT NOT NULL,
  total_price INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (showtime_id) REFERENCES showtimes(id)
);

CREATE TABLE booking_seats (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  showtime_id INT NOT NULL,
  seat_code VARCHAR(5) NOT NULL,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (showtime_id) REFERENCES showtimes(id),
  UNIQUE (showtime_id, seat_code)
);

INSERT INTO movies (title, genre, duration, poster, description, status) VALUES
('Dr.Doom', 'Hành động', 120, 'dr-doom.jpg', 'Phim mẫu', 'now_showing'),
('Thiên đường đẫm máu', 'Kinh dị', 105, 'thien-duong-dam-mau.jpg', 'Phim mẫu', 'now_showing'),
('Thứ 6 ngày 13', 'Kinh dị', 95, 'thu-6-ngay-13.jpg', 'Phim mẫu', 'coming_soon'),
('007', 'Hành động', 130, '007.jpg', 'Phim mẫu', 'coming_soon');

INSERT INTO rooms (name, seat_rows, seats_per_row) VALUES
('Phòng 1', 8, 10),
('Phòng 2', 6, 10);
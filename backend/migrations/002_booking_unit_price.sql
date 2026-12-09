-- Chạy nếu DB đã tạo từ bản schema cũ
USE cinema;
ALTER TABLE bookings ADD COLUMN unit_price DECIMAL(10,0) NOT NULL DEFAULT 0 AFTER quantity;
UPDATE bookings SET unit_price = total_price / quantity;
CREATE INDEX idx_booking_showtime ON bookings (showtime_id, status);
CREATE INDEX idx_booking_user ON bookings (user_id);

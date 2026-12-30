const express = require("express");
const db = require("../db");
const router = express.Router();
const { requireLogin, requireAdmin } = require("../middleware/auth");

// Chỉ Khách hàng (customer) mới được đặt vé & xem vé của mình
function requireCustomer(req, res, next) {
  if (req.user.role !== "customer") {
    return res
      .status(403)
      .json({ message: "Chỉ khách hàng mới được thực hiện chức năng này" });
  }
  next();
}

// 1. POST /api/bookings — Khách hàng đặt vé
router.post("/", requireLogin, requireCustomer, async (req, res) => {
  const { showtime_id, seats } = req.body;
  const userId = req.user.id;

  if (!showtime_id || !Array.isArray(seats) || seats.length === 0) {
    return res
      .status(400)
      .json({ message: "Vui lòng chọn suất chiếu và ít nhất 1 ghế" });
  }

  // Loại bỏ ghế trùng lặp nếu client gửi thừa
  const uniqueSeats = [...new Set(seats.map((s) => String(s).trim().toUpperCase()))];

  const promiseDb = db.promise();

  try {
    // Lấy giá vé từ bảng showtimes để server tự tính tổng tiền
    const [showtimeRows] = await promiseDb.query(
      "SELECT id, price FROM showtimes WHERE id = ?",
      [showtime_id]
    );

    if (showtimeRows.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy suất chiếu" });
    }

    const totalPrice = showtimeRows[0].price * uniqueSeats.length;

    // Bắt đầu Transaction để đảm bảo đặt vé & giữ ghế đồng bộ
    await promiseDb.beginTransaction();

    const [bookingResult] = await promiseDb.query(
      "INSERT INTO bookings (user_id, showtime_id, total_price) VALUES (?, ?, ?)",
      [userId, showtime_id, totalPrice]
    );
    const bookingId = bookingResult.insertId;

    // Chèn từng ghế vào booking_seats (ràng buộc UNIQUE sẽ chặn đặt trùng)
    for (const seatCode of uniqueSeats) {
      await promiseDb.query(
        "INSERT INTO booking_seats (booking_id, showtime_id, seat_code) VALUES (?, ?, ?)",
        [bookingId, showtime_id, seatCode]
      );
    }

    await promiseDb.commit();

    res.status(201).json({
      message: "Đặt vé thành công",
      booking_id: bookingId,
      showtime_id,
      seats: uniqueSeats,
      total_price: totalPrice,
    });
  } catch (err) {
    await promiseDb.rollback();

    // Lỗi trùng khóa UNIQUE (showtime_id, seat_code)
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Ghế đã có người đặt" });
    }

    res.status(500).json({ message: "Lỗi: " + err.message });
  }
});

// 2. GET /api/bookings/my — Khách hàng xem vé của mình
router.get("/my", requireLogin, requireCustomer, async (req, res) => {
  const userId = req.user.id;

  try {
    const [rows] = await db.promise().query(
      `SELECT 
        b.id,
        b.showtime_id,
        b.total_price,
        b.created_at,
        m.title AS movie_title,
        m.poster AS movie_poster,
        r.name AS room_name,
        s.start_time,
        GROUP_CONCAT(bs.seat_code ORDER BY bs.seat_code SEPARATOR ',') AS seats
      FROM bookings b
      JOIN showtimes s ON b.showtime_id = s.id
      JOIN movies m ON s.movie_id = m.id
      JOIN rooms r ON s.room_id = r.id
      LEFT JOIN booking_seats bs ON b.id = bs.booking_id
      WHERE b.user_id = ?
      GROUP BY b.id
      ORDER BY b.created_at DESC`,
      [userId]
    );

    const formatted = rows.map((row) => ({
      ...row,
      seats: row.seats ? row.seats.split(",") : [],
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: "Lỗi: " + err.message });
  }
});

// 3. GET /api/bookings — Quản lý tra cứu toàn bộ vé (?showtime_id=&search=)
router.get("/", requireLogin, requireAdmin, async (req, res) => {
  const { showtime_id, search } = req.query;

  let sql = `
    SELECT 
      b.id,
      b.user_id,
      u.full_name AS customer_name,
      u.email AS customer_email,
      b.showtime_id,
      m.title AS movie_title,
      r.name AS room_name,
      s.start_time,
      b.total_price,
      b.created_at,
      GROUP_CONCAT(bs.seat_code ORDER BY bs.seat_code SEPARATOR ',') AS seats
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN showtimes s ON b.showtime_id = s.id
    JOIN movies m ON s.movie_id = m.id
    JOIN rooms r ON s.room_id = r.id
    LEFT JOIN booking_seats bs ON b.id = bs.booking_id
    WHERE 1=1
  `;
  const params = [];

  if (showtime_id) {
    sql += " AND b.showtime_id = ?";
    params.push(showtime_id);
  }

  if (search) {
    sql += " AND (u.full_name LIKE ? OR u.email LIKE ? OR m.title LIKE ?)";
    const keyword = `%${search}%`;
    params.push(keyword, keyword, keyword);
  }

  sql += " GROUP BY b.id ORDER BY b.created_at DESC";

  try {
    const [rows] = await db.promise().query(sql, params);

    const formatted = rows.map((row) => ({
      ...row,
      seats: row.seats ? row.seats.split(",") : [],
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: "Lỗi: " + err.message });
  }
});

module.exports = router;
const express = require("express");
const db = require("../db");
const router = express.Router();
const { requireLogin, requireAdmin } = require("../middleware/auth");

// ===== Module 2: Quản lý suất chiếu =====

// POST /api/showtimes : thêm suất chiếu
router.post("/", requireLogin, requireAdmin, async (req, res) => {
  const { movie_id, room_id, start_time, price } = req.body;

  if (!movie_id || !room_id || !start_time || !price) {
    return res.status(400).json({ message: "Thiếu thông tin suất chiếu" });
  }
  if (!Number.isInteger(Number(price)) || Number(price) <= 0) {
    return res.status(400).json({ message: "Giá vé phải là số nguyên dương" });
  }
  const dateOk =
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(start_time) &&
    !isNaN(new Date(start_time.replace(" ", "T")).getTime());
  if (!dateOk) {
    return res
      .status(400)
      .json({ message: "Giờ chiếu phải có dạng YYYY-MM-DD HH:MM:SS" });
  }

  try {
    const [movies] = await db
      .promise()
      .query("SELECT duration FROM movies WHERE id = ?", [movie_id]);
    if (movies.length === 0) {
      return res.status(400).json({ message: "Phim không tồn tại" });
    }

    const [rooms] = await db
      .promise()
      .query("SELECT id FROM rooms WHERE id = ?", [room_id]);
    if (rooms.length === 0) {
      return res.status(400).json({ message: "Phòng không tồn tại" });
    }

    // Hai suất trùng nhau khi khoảng thời gian chiếu giao nhau trong cùng phòng
    const duration = movies[0].duration || 1;
    const [conflict] = await db.promise().query(
      `SELECT s.id FROM showtimes s
       JOIN movies m ON m.id = s.movie_id
       WHERE s.room_id = ?
         AND s.start_time < DATE_ADD(?, INTERVAL ? MINUTE)
         AND DATE_ADD(s.start_time, INTERVAL COALESCE(m.duration, 1) MINUTE) > ?`,
      [room_id, start_time, duration, start_time]
    );
    if (conflict.length > 0) {
      return res
        .status(409)
        .json({ message: "Phòng này đã có suất chiếu trùng giờ" });
    }

    const [result] = await db
      .promise()
      .query(
        "INSERT INTO showtimes (movie_id, room_id, start_time, price) VALUES (?, ?, ?, ?)",
        [movie_id, room_id, start_time, price]
      );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: "Lỗi: " + err.message });
  }
});

// DELETE /api/showtimes/:id : xóa suất chiếu
router.delete("/:id", requireLogin, requireAdmin, async (req, res) => {
  try {
    const [booked] = await db
      .promise()
      .query("SELECT id FROM bookings WHERE showtime_id = ? LIMIT 1", [
        req.params.id,
      ]);
    if (booked.length > 0) {
      return res
        .status(409)
        .json({ message: "Suất chiếu đã có người đặt vé, không thể xóa" });
    }

    const [result] = await db
      .promise()
      .query("DELETE FROM showtimes WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Không tìm thấy suất chiếu" });
    }
    res.json({ message: "Đã xóa suất chiếu" });
  } catch (err) {
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
      return res
        .status(409)
        .json({ message: "Suất chiếu đã có người đặt vé, không thể xóa" });
    }
    res.status(500).json({ message: "Lỗi: " + err.message });
  }
});

router.get("/", (req, res) => {
  const { movie_id, date } = req.query;

  let sql = `
    SELECT 
      s.id,
      s.movie_id,
      m.title AS movie_title,
      s.room_id,
      r.name AS room_name,
      s.start_time,
      s.price
    FROM showtimes s
    JOIN movies m ON s.movie_id = m.id
    JOIN rooms r ON s.room_id = r.id
    WHERE 1=1
  `;
  const params = [];

  if (movie_id) {
    sql += " AND s.movie_id = ?";
    params.push(movie_id);
  }

  if (date) {
    sql += " AND DATE(s.start_time) = ?";
    params.push(date);
  }

  sql += " ORDER BY s.start_time ASC";

  db.query(sql, params, (err, rows) => {
    if (err) {
      res.status(500).json({ message: "Lỗi: " + err.message });
      return;
    }
    res.json(rows);
  });
});

// ===== Module 5: Lấy sơ đồ ghế & danh sách ghế đã đặt theo suất chiếu =====
// GET /api/showtimes/:id/seats
router.get("/:id/seats", async (req, res) => {
  const showtimeId = req.params.id;

  try {
    const [showtimeRows] = await db.promise().query(
      `SELECT s.id, s.price, s.start_time, r.name AS room_name, r.seat_rows, r.seats_per_row
       FROM showtimes s
       JOIN rooms r ON s.room_id = r.id
       WHERE s.id = ?`,
      [showtimeId]
    );

    if (showtimeRows.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy suất chiếu" });
    }

    const [seatRows] = await db.promise().query(
      "SELECT seat_code FROM booking_seats WHERE showtime_id = ?",
      [showtimeId]
    );

    const showtime = showtimeRows[0];
    res.json({
      showtime_id: showtime.id,
      room_name: showtime.room_name,
      start_time: showtime.start_time,
      price: showtime.price,
      seat_rows: showtime.seat_rows,
      seats_per_row: showtime.seats_per_row,
      booked_seats: seatRows.map((row) => row.seat_code),
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi: " + err.message });
  }
});

module.exports = router;
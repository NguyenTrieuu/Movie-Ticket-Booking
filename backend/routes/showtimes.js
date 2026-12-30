const express = require("express");
const db = require("../db");
const router = express.Router();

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

module.exports = router;
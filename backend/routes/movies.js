const express = require("express");
const db = require("../db");
const router = express.Router();

router.get("/", (req, res) => {
  const { status, search } = req.query;

  let sql =
    "SELECT id, title, genre, duration, poster, description, status FROM movies WHERE 1=1";
  const params = [];

  if (status) {
    sql += " AND status = ?";
    params.push(status);
  }

  if (search) {
    sql += " AND title LIKE ?";
    params.push(`%${search}%`);
  }

  db.query(sql, params, (err, rows) => {
    if (err) {
      res.status(500).json({ message: "Lỗi: " + err.message });
      return;
    }
    res.json(rows);
  });
});

module.exports = router;
const express = require("express");
const db = require("../db");
const router = express.Router();

router.get("/", (req, res) => {
  db.query(
    "SELECT id, title, genre, duration, poster, description, status FROM movies",
    (err, rows) => {
      if (err) {
        res.status(500).json({ message: "Lỗi: " + err.message });
        return;
      }
      res.json(rows);
    }
  );
});

module.exports = router;
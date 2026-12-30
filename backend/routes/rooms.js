const express = require("express");
const db = require("../db");
const router = express.Router();

// GET /api/rooms : danh sách phòng chiếu
router.get("/", (req, res) => {
  db.query(
    "SELECT id, name, seat_rows, seats_per_row FROM rooms",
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
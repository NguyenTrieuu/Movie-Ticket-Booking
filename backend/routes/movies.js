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
router.post("/", (req, res) => {
  const { title, genre, duration, poster, description, status } = req.body;

  if (!title) {
    return res.status(400).json({ message: "Thiếu tên phim" });
  }
  if (status && !["now_showing", "coming_soon"].includes(status)) {
    return res.status(400).json({ message: "Trạng thái không hợp lệ" });
  }

  db.query(
    "INSERT INTO movies (title, genre, duration, poster, description, status) VALUES (?, ?, ?, ?, ?, ?)",
    [title, genre, duration, poster, description, status || "now_showing"],
    (err, result) => {
      if (err) {
        res.status(500).json({ message: "Lỗi: " + err.message });
        return;
      }
      res.status(201).json({ id: result.insertId, title });
    }
  );
});

router.delete("/:id", (req, res) => {
  db.query("DELETE FROM movies WHERE id = ?", [req.params.id], (err, result) => {
    if (err) {
      if (err.code === "ER_ROW_IS_REFERENCED_2") {
        return res
          .status(409)
          .json({ message: "Phim đang có suất chiếu, không thể xóa" });
      }
      return res.status(500).json({ message: "Lỗi: " + err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Không tìm thấy phim" });
    }
    res.json({ message: "Đã xóa phim" });
  });
});

module.exports = router;
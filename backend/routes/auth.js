const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const { requireLogin, JWT_SECRET } = require("../middleware/auth");
const router = express.Router();

const isText = (value) => typeof value === "string" && value.trim() !== "";

router.post("/register", async (req, res) => {
  const { full_name, email, password } = req.body || {};

  if (!isText(full_name) || !isText(email) || !isText(password)) {
    return res
      .status(400)
      .json({ message: "Thiếu họ tên, email hoặc mật khẩu" });
  }
  const name = full_name.trim();
  const mail = email.trim().toLowerCase();

  if (name.length > 100 || mail.length > 100) {
    return res.status(400).json({ message: "Họ tên hoặc email quá dài" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
    return res.status(400).json({ message: "Email không hợp lệ" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Mật khẩu tối thiểu 6 ký tự" });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    // Không nhận role từ client: tài khoản đăng ký luôn là customer
    const [result] = await db
      .promise()
      .query(
        "INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)",
        [name, mail, hash]
      );
    res
      .status(201)
      .json({ id: result.insertId, full_name: name, email: mail });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Email đã được đăng ký" });
    }
    res.status(500).json({ message: "Lỗi: " + err.message });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!isText(email) || !isText(password)) {
    return res.status(400).json({ message: "Thiếu email hoặc mật khẩu" });
  }

  try {
    const [rows] = await db
      .promise()
      .query("SELECT * FROM users WHERE email = ?", [
        email.trim().toLowerCase(),
      ]);
    const user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Sai email hoặc mật khẩu" });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
      expiresIn: "1d",
    });
    res.json({
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi: " + err.message });
  }
});

// Xem thông tin tài khoản đang đăng nhập (dùng để thử token)
router.get("/me", requireLogin, async (req, res) => {
  try {
    const [rows] = await db
      .promise()
      .query("SELECT id, full_name, email, role FROM users WHERE id = ?", [
        req.user.id,
      ]);
    if (!rows[0]) {
      return res.status(404).json({ message: "Không tìm thấy tài khoản" });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Lỗi: " + err.message });
  }
});

module.exports = router;

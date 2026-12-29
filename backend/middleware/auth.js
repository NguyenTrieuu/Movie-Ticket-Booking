const jwt = require("jsonwebtoken");

// Khóa ký token. Khi chạy thật phải đặt biến môi trường JWT_SECRET.
const JWT_SECRET = process.env.JWT_SECRET || "movie-ticket-dev-secret";

// Chưa đăng nhập (thiếu token, token sai hoặc hết hạn) -> 401
function requireLogin(req, res, next) {
  const [type, token] = (req.headers.authorization || "").split(" ");

  if (type !== "Bearer" || !token) {
    return res.status(401).json({ message: "Bạn chưa đăng nhập" });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET); // { id, role }
  } catch (err) {
    return res
      .status(401)
      .json({ message: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn" });
  }
  next();
}

// Sai quyền -> 403. Luôn đặt SAU requireLogin.
function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Bạn không có quyền thực hiện" });
  }
  next();
}

module.exports = { requireLogin, requireAdmin, JWT_SECRET };

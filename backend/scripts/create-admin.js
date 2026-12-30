// Cách chạy (trong thư mục backend):
// node scripts/create-admin.js admin@cinema.com matkhau123
const bcrypt = require("bcryptjs");
const db = require("../db");

async function main() {
  const [rawEmail, password] = process.argv.slice(2);

  if (!rawEmail || !password || password.length < 6) {
    console.log("Cách dùng: node scripts/create-admin.js <email> <mật khẩu từ 6 ký tự>");
    return;
  }

  const email = rawEmail.trim().toLowerCase();
  const hash = await bcrypt.hash(password, 10);

  // Email đã có thì nâng thành admin và đặt lại mật khẩu
  await db.promise().query(
    `INSERT INTO users (full_name, email, password, role)
     VALUES (?, ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE password = ?, role = 'admin'`,
    ["Quản trị viên", email, hash, hash]
  );
  console.log("Đã tạo tài khoản admin: " + email);
}

main()
  .catch((err) => console.log("Lỗi: " + err.message))
  .finally(() => db.end());

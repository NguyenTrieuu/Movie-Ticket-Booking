import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from './config/db.js';

const email = 'admin@cinema.com';
const hash = await bcrypt.hash('admin123', 10);
await pool.query(
  `INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', ?, ?, 'admin')
   ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'admin'`,
  [email, hash]
);
console.log(`Đã tạo admin: ${email} / admin123`);
process.exit(0);

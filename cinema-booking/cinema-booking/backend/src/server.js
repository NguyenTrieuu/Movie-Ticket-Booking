import 'dotenv/config';
import app from './app.js';
import { pool } from './config/db.js';

const port = process.env.PORT || 5000;
try {
  await pool.query('SELECT 1');
  console.log('MySQL connected');
} catch (e) {
  console.error('Không kết nối được MySQL:', e.message);
  process.exit(1);
}
app.listen(port, () => console.log(`API chạy tại http://localhost:${port}`));

import { pool, withTransaction } from '../../config/db.js';

const SELECT = `
  SELECT b.*, s.start_time, s.end_time, m.title AS movie_title, r.name AS room_name,
         u.name AS user_name, u.email AS user_email
  FROM bookings b
  JOIN showtimes s ON s.id = b.showtime_id
  JOIN movies m ON m.id = s.movie_id
  JOIN rooms r ON r.id = s.room_id
  JOIN users u ON u.id = b.user_id`;

export const bookingRepository = {
  withTransaction,

  // Khóa CHỈ dòng suất chiếu (không khóa phòng) để các suất khác cùng phòng vẫn đặt được song song
  async lockShowtime(conn, showtimeId) {
    const [rows] = await conn.query(
      'SELECT id, room_id, price, start_time FROM showtimes WHERE id = ? FOR UPDATE', [showtimeId]);
    if (!rows[0]) return null;
    const [rooms] = await conn.query('SELECT capacity FROM rooms WHERE id = ?', [rows[0].room_id]);
    return { ...rows[0], capacity: rooms[0].capacity };
  },
  async countBooked(conn, showtimeId) {
    const [rows] = await conn.query(
      "SELECT COALESCE(SUM(quantity),0) AS booked FROM bookings WHERE showtime_id = ? AND status = 'confirmed'", [showtimeId]);
    return Number(rows[0].booked);
  },
  async insert(conn, b) {
    const [r] = await conn.query(
      'INSERT INTO bookings (user_id, showtime_id, quantity, unit_price, total_price) VALUES (?,?,?,?,?)',
      [b.user_id, b.showtime_id, b.quantity, b.unit_price, b.total_price]);
    return r.insertId;
  },
  async findById(id) {
    const [rows] = await pool.query(`${SELECT} WHERE b.id = ?`, [id]);
    return rows[0] || null;
  },
  async findByUser(userId) {
    const [rows] = await pool.query(`${SELECT} WHERE b.user_id = ? ORDER BY s.start_time DESC, b.id DESC`, [userId]);
    return rows;
  },
  async findAll({ status, date, showtimeId } = {}) {
    const where = [], params = [];
    if (status) { where.push('b.status = ?'); params.push(status); }
    if (date) { where.push('DATE(s.start_time) = ?'); params.push(date); }
    if (showtimeId) { where.push('b.showtime_id = ?'); params.push(showtimeId); }
    const sql = `${SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY b.created_at DESC, b.id DESC`;
    const [rows] = await pool.query(sql, params);
    return rows;
  },
  async cancel(id) {
    const [r] = await pool.query("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND status = 'confirmed'", [id]);
    return r.affectedRows;
  },
};

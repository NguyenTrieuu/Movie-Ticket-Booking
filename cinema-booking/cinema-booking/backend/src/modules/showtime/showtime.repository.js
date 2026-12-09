import { pool } from '../../config/db.js';

// booked = tổng vé đã đặt (chỉ tính vé chưa hủy)
const SELECT = `
  SELECT s.*, m.title AS movie_title, m.duration_minutes, r.name AS room_name, r.capacity,
    COALESCE((SELECT SUM(b.quantity) FROM bookings b WHERE b.showtime_id = s.id AND b.status = 'confirmed'), 0) AS booked
  FROM showtimes s
  JOIN movies m ON m.id = s.movie_id
  JOIN rooms r ON r.id = s.room_id`;

export const showtimeRepository = {
  async findAll({ date, movieId } = {}) {
    const where = [];
    const params = [];
    if (date) { where.push('DATE(s.start_time) = ?'); params.push(date); }
    if (movieId) { where.push('s.movie_id = ?'); params.push(movieId); }
    const sql = `${SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY s.start_time`;
    const [rows] = await pool.query(sql, params);
    return rows;
  },
  async findById(id) {
    const [rows] = await pool.query(`${SELECT} WHERE s.id = ?`, [id]);
    return rows[0] || null;
  },
  // Trùng lịch: cùng phòng và khoảng thời gian giao nhau
  async findOverlap(roomId, start, end, excludeId = 0) {
    const [rows] = await pool.query(
      'SELECT id FROM showtimes WHERE room_id = ? AND start_time < ? AND end_time > ? AND id <> ? LIMIT 1',
      [roomId, end, start, excludeId]
    );
    return rows[0] || null;
  },
  async create(d) {
    const [r] = await pool.query(
      'INSERT INTO showtimes (movie_id, room_id, start_time, end_time, price) VALUES (?,?,?,?,?)',
      [d.movie_id, d.room_id, d.start_time, d.end_time, d.price]
    );
    return r.insertId;
  },
  async update(id, d) {
    const [r] = await pool.query(
      'UPDATE showtimes SET movie_id=?, room_id=?, start_time=?, end_time=?, price=? WHERE id=?',
      [d.movie_id, d.room_id, d.start_time, d.end_time, d.price, id]
    );
    return r.affectedRows;
  },
  async remove(id) {
    const [r] = await pool.query('DELETE FROM showtimes WHERE id = ?', [id]);
    return r.affectedRows;
  },
};

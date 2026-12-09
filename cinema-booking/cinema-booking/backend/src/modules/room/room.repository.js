import { pool } from '../../config/db.js';

export const roomRepository = {
  async findAll() {
    const [rows] = await pool.query('SELECT * FROM rooms ORDER BY id');
    return rows;
  },
  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM rooms WHERE id = ?', [id]);
    return rows[0] || null;
  },
  async create(d) {
    const [r] = await pool.query('INSERT INTO rooms (name, capacity) VALUES (?,?)', [d.name, d.capacity]);
    return r.insertId;
  },
  async update(id, d) {
    const [r] = await pool.query('UPDATE rooms SET name=?, capacity=? WHERE id=?', [d.name, d.capacity, id]);
    return r.affectedRows;
  },
  async remove(id) {
    const [r] = await pool.query('DELETE FROM rooms WHERE id = ?', [id]);
    return r.affectedRows;
  },
};

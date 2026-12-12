import { pool } from '../../config/db.js';

// Tầng 1: chỉ làm việc với SQL, không chứa logic nghiệp vụ.
export const movieRepository = {
  async findAll(search = '') {
    const [rows] = await pool.query('SELECT * FROM movies WHERE title LIKE ? ORDER BY id DESC', [`%${search}%`]);
    return rows;
  },
  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM movies WHERE id = ?', [id]);
    return rows[0] || null;
  },
  async create(d) {
    const [r] = await pool.query(
      'INSERT INTO movies (title, description, genre, duration_minutes, release_date, poster_url) VALUES (?,?,?,?,?,?)',
      [d.title, d.description, d.genre, d.duration_minutes, d.release_date, d.poster_url]
    );
    return r.insertId;
  },
  async update(id, d) {
    const [r] = await pool.query(
      'UPDATE movies SET title=?, description=?, genre=?, duration_minutes=?, release_date=?, poster_url=? WHERE id=?',
      [d.title, d.description, d.genre, d.duration_minutes, d.release_date, d.poster_url, id]
    );
    return r.affectedRows;
  },
  async remove(id) {
    const [r] = await pool.query('DELETE FROM movies WHERE id = ?', [id]);
    return r.affectedRows;
  },
};

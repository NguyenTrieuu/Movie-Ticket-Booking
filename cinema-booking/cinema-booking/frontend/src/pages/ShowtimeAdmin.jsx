import { useEffect, useState } from 'react';
import { api, fmtDateTime, toInputDateTime, fmtMoney } from '../api/client.js';
import Message from '../components/Message.jsx';

const EMPTY = { movie_id: '', room_id: '', start_time: '', price: '' };

export default function ShowtimeAdmin() {
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [filter, setFilter] = useState({ date: '', movieId: '' });
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async (f = filter) => {
    const qs = new URLSearchParams();
    if (f.date) qs.set('date', f.date);
    if (f.movieId) qs.set('movieId', f.movieId);
    try { setShowtimes(await api(`/showtimes?${qs}`)); } catch (e) { setError(e.message); }
  };
  useEffect(() => {
    Promise.all([api('/movies'), api('/rooms')]).then(([m, r]) => { setMovies(m); setRooms(r); }).catch((e) => setError(e.message));
    load();
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const reset = () => { setForm(EMPTY); setEditingId(null); };

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api(editingId ? `/showtimes/${editingId}` : '/showtimes', { method: editingId ? 'PUT' : 'POST', body: form });
      setSuccess(editingId ? 'Đã cập nhật suất chiếu' : 'Đã thêm suất chiếu');
      reset(); load();
    } catch (e) { setError(e.message); } // ví dụ: lỗi trùng lịch phòng
  };
  const remove = async (s) => {
    if (!confirm('Xóa suất chiếu này?')) return;
    setError(''); setSuccess('');
    try { await api(`/showtimes/${s.id}`, { method: 'DELETE' }); setSuccess('Đã xóa suất chiếu'); load(); }
    catch (e) { setError(e.message); }
  };
  const applyFilter = (patch) => { const f = { ...filter, ...patch }; setFilter(f); load(f); };

  return (
    <>
      <h1>Quản lý suất chiếu</h1>
      <Message error={error} success={success} />
      <form className="card" onSubmit={submit}>
        <div className="row">
          <label>Phim *
            <select name="movie_id" value={form.movie_id} onChange={change} required>
              <option value="">-- Chọn phim --</option>
              {movies.map((m) => <option key={m.id} value={m.id}>{m.title} ({m.duration_minutes}')</option>)}
            </select>
          </label>
          <label>Phòng *
            <select name="room_id" value={form.room_id} onChange={change} required>
              <option value="">-- Chọn phòng --</option>
              {rooms.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.capacity} ghế)</option>)}
            </select>
          </label>
          <label>Giờ bắt đầu *<input type="datetime-local" name="start_time" value={form.start_time} onChange={change} required /></label>
          <label>Giá vé (đ) *<input type="number" min="0" name="price" value={form.price} onChange={change} required /></label>
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn" type="submit">{editingId ? 'Lưu thay đổi' : 'Thêm suất chiếu'}</button>
          {editingId && <button className="btn ghost" type="button" style={{ color: 'var(--ink)' }} onClick={reset}>Hủy sửa</button>}
        </div>
      </form>

      <div className="card row">
        <label>Lọc theo ngày<input type="date" value={filter.date} onChange={(e) => applyFilter({ date: e.target.value })} /></label>
        <label>Lọc theo phim
          <select value={filter.movieId} onChange={(e) => applyFilter({ movieId: e.target.value })}>
            <option value="">Tất cả phim</option>
            {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </label>
        <button className="btn ghost" style={{ color: 'var(--ink)' }} onClick={() => applyFilter({ date: '', movieId: '' })}>Xóa lọc</button>
      </div>

      {showtimes.length === 0 ? <div className="empty">Không có suất chiếu nào.</div> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Phim</th><th>Phòng</th><th>Bắt đầu</th><th>Kết thúc</th><th>Giá</th><th>Đã đặt</th><th></th></tr></thead>
            <tbody>
              {showtimes.map((s) => (
                <tr key={s.id}>
                  <td>{s.movie_title}</td><td>{s.room_name}</td>
                  <td>{fmtDateTime(s.start_time)}</td><td>{fmtDateTime(s.end_time)}</td>
                  <td>{fmtMoney(s.price)}</td><td>{s.booked}/{s.capacity}</td>
                  <td className="actions">
                    <button className="btn ghost" style={{ color: 'var(--ink)' }} onClick={() => {
                      setEditingId(s.id);
                      setForm({ movie_id: s.movie_id, room_id: s.room_id, start_time: toInputDateTime(s.start_time), price: s.price });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}>Sửa</button>
                    <button className="btn danger" onClick={() => remove(s)}>Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

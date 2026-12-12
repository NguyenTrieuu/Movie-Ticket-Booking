import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Message from '../components/Message.jsx';

const EMPTY = { title: '', genre: '', duration_minutes: '', release_date: '', poster_url: '', description: '' };

export default function MovieList() {
  const { isAdmin } = useAuth();
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async (keyword = search) => {
    try { setMovies(await api(`/movies?search=${encodeURIComponent(keyword)}`)); }
    catch (e) { setError(e.message); }
  };
  useEffect(() => { load(''); }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const reset = () => { setForm(EMPTY); setEditingId(null); };

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api(editingId ? `/movies/${editingId}` : '/movies', { method: editingId ? 'PUT' : 'POST', body: form });
      setSuccess(editingId ? 'Đã cập nhật phim' : 'Đã thêm phim');
      reset(); load();
    } catch (e) { setError(e.message); }
  };

  const edit = (m) => {
    setEditingId(m.id);
    setForm({ ...EMPTY, ...Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v ?? ''])) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (m) => {
    if (!confirm(`Xóa phim "${m.title}"?`)) return;
    setError(''); setSuccess('');
    try { await api(`/movies/${m.id}`, { method: 'DELETE' }); setSuccess('Đã xóa phim'); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <>
      <h1>Danh sách phim</h1>
      <Message error={error} success={success} />

      {isAdmin && (
        <form className="card" onSubmit={submit}>
          <div className="row">
            <label>Tên phim *<input name="title" value={form.title} onChange={change} required /></label>
            <label>Thể loại<input name="genre" value={form.genre} onChange={change} /></label>
            <label>Thời lượng (phút) *<input name="duration_minutes" type="number" min="1" value={form.duration_minutes} onChange={change} required /></label>
            <label>Ngày khởi chiếu<input name="release_date" type="date" value={form.release_date} onChange={change} /></label>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <label>Mô tả<textarea name="description" rows="2" value={form.description} onChange={change} /></label>
            <button className="btn" type="submit">{editingId ? 'Lưu thay đổi' : 'Thêm phim'}</button>
            {editingId && <button className="btn ghost" type="button" onClick={reset} style={{ color: 'var(--ink)' }}>Hủy sửa</button>}
          </div>
        </form>
      )}

      <form className="row card" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <label>Tìm theo tên phim<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nhập tên phim..." /></label>
        <button className="btn" type="submit">Tìm</button>
        <button className="btn ghost" type="button" style={{ color: 'var(--ink)' }} onClick={() => { setSearch(''); load(''); }}>Xóa lọc</button>
      </form>

      {movies.length === 0 ? <div className="empty">Chưa có phim nào khớp.</div> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Tên phim</th><th>Thể loại</th><th>Thời lượng</th><th>Khởi chiếu</th>{isAdmin && <th></th>}</tr></thead>
            <tbody>
              {movies.map((m) => (
                <tr key={m.id}>
                  <td>{m.title}</td><td>{m.genre}</td><td>{m.duration_minutes} phút</td><td>{m.release_date}</td>
                  {isAdmin && (
                    <td className="actions">
                      <button className="btn ghost" style={{ color: 'var(--ink)' }} onClick={() => edit(m)}>Sửa</button>
                      <button className="btn danger" onClick={() => remove(m)}>Xóa</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

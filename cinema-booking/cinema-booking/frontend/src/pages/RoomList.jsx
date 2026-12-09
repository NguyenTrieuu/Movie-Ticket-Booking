import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import Message from '../components/Message.jsx';

const EMPTY = { name: '', capacity: '' };

export default function RoomList() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => { try { setRooms(await api('/rooms')); } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, []);

  const reset = () => { setForm(EMPTY); setEditingId(null); };
  const submit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api(editingId ? `/rooms/${editingId}` : '/rooms', { method: editingId ? 'PUT' : 'POST', body: form });
      setSuccess(editingId ? 'Đã cập nhật phòng' : 'Đã thêm phòng');
      reset(); load();
    } catch (e) { setError(e.message); }
  };
  const remove = async (r) => {
    if (!confirm(`Xóa ${r.name}?`)) return;
    setError(''); setSuccess('');
    try { await api(`/rooms/${r.id}`, { method: 'DELETE' }); setSuccess('Đã xóa phòng'); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <>
      <h1>Phòng chiếu</h1>
      <Message error={error} success={success} />
      <form className="card row" onSubmit={submit}>
        <label>Tên phòng *<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label>Sức chứa (ghế) *<input type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} required /></label>
        <button className="btn" type="submit">{editingId ? 'Lưu thay đổi' : 'Thêm phòng'}</button>
        {editingId && <button className="btn ghost" type="button" style={{ color: 'var(--ink)' }} onClick={reset}>Hủy sửa</button>}
      </form>
      {rooms.length === 0 ? <div className="empty">Chưa có phòng chiếu nào.</div> : (
        <table>
          <thead><tr><th>Tên phòng</th><th>Sức chứa</th><th></th></tr></thead>
          <tbody>
            {rooms.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td><td>{r.capacity}</td>
                <td className="actions">
                  <button className="btn ghost" style={{ color: 'var(--ink)' }} onClick={() => { setEditingId(r.id); setForm({ name: r.name, capacity: r.capacity }); }}>Sửa</button>
                  <button className="btn danger" onClick={() => remove(r)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

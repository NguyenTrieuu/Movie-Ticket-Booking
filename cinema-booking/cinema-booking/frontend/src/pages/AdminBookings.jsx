import { useEffect, useMemo, useState } from 'react';
import { api, fmtDateTime, fmtMoney } from '../api/client.js';
import Message from '../components/Message.jsx';

export default function AdminBookings() {
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState({ status: '', date: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async (f = filter) => {
    const qs = new URLSearchParams();
    if (f.status) qs.set('status', f.status);
    if (f.date) qs.set('date', f.date);
    try { setRows(await api(`/bookings?${qs}`)); } catch (e) { setError(e.message); }
  };
  useEffect(() => { load(); }, []);
  const apply = (patch) => { const f = { ...filter, ...patch }; setFilter(f); load(f); };

  const stats = useMemo(() => {
    const ok = rows.filter((r) => r.status === 'confirmed');
    return { orders: ok.length, tickets: ok.reduce((s, r) => s + r.quantity, 0), revenue: ok.reduce((s, r) => s + Number(r.total_price), 0) };
  }, [rows]);

  const cancel = async (r) => {
    if (!confirm(`Hủy vé ${r.code} của ${r.user_name}?`)) return;
    setError(''); setSuccess('');
    try { await api(`/bookings/${r.id}/cancel`, { method: 'PATCH' }); setSuccess(`Đã hủy vé ${r.code}`); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <>
      <h1>Đơn đặt vé</h1>
      <Message error={error} success={success} />
      <div className="stats">
        <div className="card"><div className="muted small">Đơn đang hiệu lực</div><b>{stats.orders}</b></div>
        <div className="card"><div className="muted small">Vé đã bán</div><b>{stats.tickets}</b></div>
        <div className="card"><div className="muted small">Doanh thu</div><b>{fmtMoney(stats.revenue)}</b></div>
      </div>
      <div className="card row">
        <label>Trạng thái
          <select value={filter.status} onChange={(e) => apply({ status: e.target.value })}>
            <option value="">Tất cả</option><option value="confirmed">Đã đặt</option><option value="cancelled">Đã hủy</option>
          </select>
        </label>
        <label>Ngày chiếu<input type="date" value={filter.date} onChange={(e) => apply({ date: e.target.value })} /></label>
        <button className="btn ghost" style={{ color: 'var(--ink)' }} onClick={() => apply({ status: '', date: '' })}>Xóa lọc</button>
      </div>
      {rows.length === 0 ? <div className="empty">Chưa có đơn đặt vé nào.</div> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Mã vé</th><th>Khách hàng</th><th>Phim</th><th>Giờ chiếu</th><th>Số vé</th><th>Tổng tiền</th><th>Trạng thái</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.code}</b></td>
                  <td>{r.user_name}<div className="muted small">{r.user_email}</div></td>
                  <td>{r.movie_title}<div className="muted small">{r.room_name}</div></td>
                  <td>{fmtDateTime(r.start_time)}</td><td>{r.quantity}</td><td>{fmtMoney(r.total_price)}</td>
                  <td><span className={`badge ${r.status}`}>{r.status === 'confirmed' ? 'Đã đặt' : 'Đã hủy'}</span></td>
                  <td>{r.status === 'confirmed' && <button className="btn danger" onClick={() => cancel(r)}>Hủy</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtDateTime, fmtMoney, toDate } from '../api/client.js';
import Message from '../components/Message.jsx';

const TABS = [
  ['upcoming', 'Sắp chiếu'],
  ['past', 'Đã xem'],
  ['cancelled', 'Đã hủy'],
];

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => { try { setTickets(await api('/bookings/my')); } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, []);

  const groups = useMemo(() => {
    const now = new Date();
    const g = { upcoming: [], past: [], cancelled: [] };
    tickets.forEach((t) => {
      if (t.status === 'cancelled') g.cancelled.push(t);
      else if (toDate(t.start_time) > now) g.upcoming.push(t);
      else g.past.push(t);
    });
    g.upcoming.reverse(); // gần giờ chiếu nhất lên đầu
    return g;
  }, [tickets]);

  const cancel = async (t) => {
    if (!confirm(`Hủy vé ${t.code} (${t.quantity} vé "${t.movie_title}")?`)) return;
    setError(''); setSuccess('');
    try { await api(`/bookings/${t.id}/cancel`, { method: 'PATCH' }); setSuccess(`Đã hủy vé ${t.code}`); load(); }
    catch (e) { setError(e.message); }
  };

  const list = groups[tab];
  return (
    <>
      <h1>Vé của tôi</h1>
      <Message error={error} success={success} />
      <div className="tabs" role="tablist">
        {TABS.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>
            {label} ({groups[key].length})
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="empty">
          {tab === 'upcoming' ? <>Bạn chưa có vé sắp chiếu. <Link to="/book"><b>Đặt vé ngay</b></Link></> : 'Chưa có vé nào ở mục này.'}
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Mã vé</th><th>Phim</th><th>Phòng</th><th>Giờ chiếu</th><th>Số vé</th><th>Tổng tiền</th><th></th></tr></thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id}>
                  <td><b>{t.code}</b></td><td>{t.movie_title}</td><td>{t.room_name}</td><td>{fmtDateTime(t.start_time)}</td>
                  <td>{t.quantity} × {fmtMoney(t.unit_price)}</td><td>{fmtMoney(t.total_price)}</td>
                  <td>
                    {tab === 'upcoming' && (t.can_cancel
                      ? <button className="btn danger" onClick={() => cancel(t)}>Hủy vé</button>
                      : <span className="muted small">Không thể hủy (còn dưới 60 phút)</span>)}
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

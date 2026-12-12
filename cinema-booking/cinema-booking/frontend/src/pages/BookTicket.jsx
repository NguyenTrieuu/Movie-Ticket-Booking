import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, fmtDateTime, fmtMoney, toDate, MAX_PER_BOOKING } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Message from '../components/Message.jsx';

export default function BookTicket() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [filter, setFilter] = useState({ date: '', movieId: '' });
  const [showPast, setShowPast] = useState(false);
  const [qty, setQty] = useState({}); // { [showtimeId]: số vé }
  const [confirmId, setConfirmId] = useState(null); // suất đang chờ xác nhận
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async (f = filter) => {
    const qs = new URLSearchParams();
    if (f.date) qs.set('date', f.date);
    if (f.movieId) qs.set('movieId', f.movieId);
    try { setShowtimes(await api(`/showtimes?${qs}`)); } catch (e) { setError(e.message); }
  };
  useEffect(() => { api('/movies').then(setMovies).catch((e) => setError(e.message)); load(); }, []);

  const applyFilter = (patch) => { const f = { ...filter, ...patch }; setFilter(f); setConfirmId(null); load(f); };

  const visible = useMemo(
    () => showtimes.filter((s) => showPast || toDate(s.start_time) > new Date()),
    [showtimes, showPast]
  );

  const getQty = (s) => Math.min(Math.max(1, Number(qty[s.id] || 1)), Math.min(MAX_PER_BOOKING, s.capacity - s.booked));
  const setQ = (s, n) => { setQty({ ...qty, [s.id]: n }); setConfirmId(null); };

  const book = async (s) => {
    setBusy(true); setError(''); setSuccess('');
    try {
      const b = await api('/bookings', { method: 'POST', body: { showtime_id: s.id, quantity: getQty(s) } });
      setSuccess(`Đặt thành công! Mã vé ${b.code}: ${b.quantity} vé "${s.movie_title}", tổng ${fmtMoney(b.total_price)}.`);
      setConfirmId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setError(e.message); setConfirmId(null); }
    finally { setBusy(false); load(); } // luôn tải lại để cập nhật số chỗ còn
  };

  return (
    <>
      <h1>Đặt vé</h1>
      <Message error={error} success={success} />
      <div className="card row">
        <label>Phim
          <select value={filter.movieId} onChange={(e) => applyFilter({ movieId: e.target.value })}>
            <option value="">Tất cả phim</option>
            {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </label>
        <label>Ngày chiếu<input type="date" value={filter.date} onChange={(e) => applyFilter({ date: e.target.value })} /></label>
        <label style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 'none' }}>
          <input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} /> Hiện suất đã chiếu
        </label>
        <button className="btn ghost" style={{ color: 'var(--ink)' }} onClick={() => applyFilter({ date: '', movieId: '' })}>Xóa lọc</button>
      </div>

      {visible.length === 0 && <div className="empty">Không có suất chiếu sắp tới phù hợp.</div>}

      {visible.map((s) => {
        const left = s.capacity - s.booked;
        const past = toDate(s.start_time) <= new Date();
        const n = left > 0 ? getQty(s) : 0;
        const pct = Math.round((s.booked / s.capacity) * 100);
        const disabled = left <= 0 || past || busy;
        return (
          <div className="card showtime" key={s.id}>
            <div className="showtime-main">
              <div>
                <strong>{s.movie_title}</strong>
                <div className="muted">{fmtDateTime(s.start_time)} – {s.end_time.slice(11, 16)} · {s.room_name} · {fmtMoney(s.price)}/vé</div>
                <div className="seatbar" title={`${s.booked}/${s.capacity} chỗ đã đặt`}><span style={{ width: `${pct}%` }} className={pct >= 90 ? 'hot' : ''} /></div>
                <div className="muted small">
                  {past ? 'Đã chiếu' : left <= 0 ? <span className="badge full">Hết chỗ</span> : `Còn ${left}/${s.capacity} chỗ`}
                </div>
              </div>
              {!past && left > 0 && (
                <div className="buy">
                  <div className="stepper" role="group" aria-label="Số vé">
                    <button type="button" onClick={() => setQ(s, n - 1)} disabled={n <= 1 || disabled} aria-label="Giảm">−</button>
                    <output>{n}</output>
                    <button type="button" onClick={() => setQ(s, n + 1)} disabled={n >= Math.min(left, MAX_PER_BOOKING) || disabled} aria-label="Tăng">+</button>
                  </div>
                  <div className="total">{fmtMoney(Number(s.price) * n)}</div>
                  {!user ? (
                    <button className="btn" onClick={() => navigate('/login')}>Đăng nhập để đặt</button>
                  ) : confirmId === s.id ? (
                    <div className="confirm">
                      <button className="btn" disabled={busy} onClick={() => book(s)}>{busy ? 'Đang đặt...' : `Xác nhận ${n} vé`}</button>
                      <button className="btn ghost" style={{ color: 'var(--ink)' }} onClick={() => setConfirmId(null)}>Hủy</button>
                    </div>
                  ) : (
                    <button className="btn" disabled={disabled} onClick={() => setConfirmId(s.id)}>Đặt vé</button>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}

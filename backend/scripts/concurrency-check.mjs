// Chạy khi backend đang bật:  node scripts/concurrency-check.mjs
// Tạo phòng 5 ghế + suất chiếu mới, bắn 12 yêu cầu đặt 1 vé cùng lúc. Kỳ vọng: đúng 5 thành công.
const BASE = process.env.BASE_URL || 'http://localhost:5000/api';
const call = async (path, method = 'GET', body, token) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, json: await res.json() };
};
const pad = (n) => String(n).padStart(2, '0');
const d = new Date(Date.now() + 2 * 86400000);
const start = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;

const admin = (await call('/auth/login', 'POST', { email: 'admin@cinema.com', password: 'admin123' })).json.data.token;
const room = (await call('/rooms', 'POST', { name: 'Race ' + Date.now(), capacity: 5 }, admin)).json.data;
const movie = (await call('/movies', 'POST', { title: 'Race ' + Date.now(), duration_minutes: 60 }, admin)).json.data;
const st = (await call('/showtimes', 'POST', { movie_id: movie.id, room_id: room.id, start_time: start, price: 50000 }, admin)).json.data;

const users = await Promise.all(Array.from({ length: 12 }, (_, i) =>
  call('/auth/register', 'POST', { name: 'U' + i, email: `race${Date.now()}_${i}@t.com`, password: '123456' })));
const results = await Promise.all(users.map((u) =>
  call('/bookings', 'POST', { showtime_id: st.id, quantity: 1 }, u.json.data.token)));

const okCount = results.filter((r) => r.status === 201).length;
const full = results.filter((r) => r.status === 409).length;
const after = (await call(`/showtimes/${st.id}`)).json.data;
console.log({ thanhCong: okCount, biTuChoi409: full, booked: after.booked, capacity: after.capacity });
console.log(okCount === 5 && Number(after.booked) === 5 ? 'PASS: không bán quá chỗ' : 'FAIL: có lỗi đặt đồng thời');

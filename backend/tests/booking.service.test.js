import test from 'node:test';
import assert from 'node:assert/strict';
import { createBookingService } from '../src/modules/booking/booking.service.factory.js';

// ---- Repository giả trong bộ nhớ, mô phỏng đúng hợp đồng của booking.repository.js ----
const pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
const inMinutes = (m) => fmt(new Date(Date.now() + m * 60000));

function makeEnv({ capacity = 5, price = 100000, startInMinutes = 24 * 60 } = {}) {
  const db = {
    showtimes: new Map([[1, { id: 1, room_id: 1, price, start_time: inMinutes(startInMinutes), capacity }]]),
    bookings: [],
    nextId: 1,
  };
  let queue = Promise.resolve(); // mô phỏng SELECT ... FOR UPDATE: các transaction nối đuôi nhau
  const view = (b) => ({ ...b, start_time: db.showtimes.get(b.showtime_id).start_time, movie_title: 'Phim', room_name: 'P1' });
  const repo = {
    withTransaction(fn) {
      const run = queue.then(() => fn({}));
      queue = run.catch(() => {});
      return run;
    },
    async lockShowtime(conn, id) { return db.showtimes.get(id) ? { ...db.showtimes.get(id) } : null; },
    async countBooked(conn, id) {
      return db.bookings.filter((b) => b.showtime_id === id && b.status === 'confirmed').reduce((s, b) => s + b.quantity, 0);
    },
    async insert(conn, b) { const id = db.nextId++; db.bookings.push({ id, status: 'confirmed', ...b }); return id; },
    async findById(id) { const b = db.bookings.find((x) => x.id === id); return b ? view(b) : null; },
    async findByUser(uid) { return db.bookings.filter((b) => b.user_id === uid).map(view); },
    async findAll() { return db.bookings.map(view); },
    async cancel(id) { const b = db.bookings.find((x) => x.id === id); if (b) b.status = 'cancelled'; return 1; },
  };
  return { db, svc: createBookingService(repo) };
}
const customer = (id) => ({ id, role: 'customer' });
const admin = { id: 99, role: 'admin' };
const rejects = (p, status, re) => assert.rejects(p, (e) => e.status === status && (!re || re.test(e.message)));

test('đặt vé thành công: tính tổng tiền, sinh mã vé, lưu unit_price', async () => {
  const { svc } = makeEnv({ price: 90000 });
  const b = await svc.create(1, { showtime_id: 1, quantity: 3 });
  assert.equal(Number(b.total_price), 270000);
  assert.equal(Number(b.unit_price), 90000);
  assert.equal(b.code, 'BK000001');
  assert.equal(b.status, 'confirmed');
  assert.equal(b.can_cancel, true);
});

test('đặt vượt số chỗ trống -> 409 và nêu số chỗ còn', async () => {
  const { svc } = makeEnv({ capacity: 5 });
  await svc.create(1, { showtime_id: 1, quantity: 3 });
  await rejects(svc.create(2, { showtime_id: 1, quantity: 3 }), 409, /còn 2/);
});

test('đặt vừa đủ chỗ thì được, sau đó hết chỗ -> 409', async () => {
  const { svc } = makeEnv({ capacity: 5 });
  await svc.create(1, { showtime_id: 1, quantity: 5 });
  await rejects(svc.create(2, { showtime_id: 1, quantity: 1 }), 409, /hết chỗ/);
});

test('chỗ của nhiều người cộng dồn chung một suất', async () => {
  const { svc } = makeEnv({ capacity: 5 });
  await svc.create(1, { showtime_id: 1, quantity: 2 });
  await svc.create(2, { showtime_id: 1, quantity: 2 });
  await rejects(svc.create(3, { showtime_id: 1, quantity: 2 }), 409, /còn 1/);
});

test('dữ liệu đầu vào sai -> 400', async () => {
  const { svc } = makeEnv();
  for (const q of [0, -2, 1.5, 'abc', 11]) await rejects(svc.create(1, { showtime_id: 1, quantity: q }), 400);
  await rejects(svc.create(1, { showtime_id: 'x', quantity: 1 }), 400);
  await rejects(svc.create(1, { quantity: 1 }), 400);
});

test('suất chiếu không tồn tại -> 404', async () => {
  const { svc } = makeEnv();
  await rejects(svc.create(1, { showtime_id: 777, quantity: 1 }), 404);
});

test('suất đã bắt đầu thì không đặt được', async () => {
  const { svc } = makeEnv({ startInMinutes: -10 });
  await rejects(svc.create(1, { showtime_id: 1, quantity: 1 }), 400, /đã bắt đầu/);
});

test('hủy vé hoàn lại chỗ cho người khác đặt', async () => {
  const { svc } = makeEnv({ capacity: 5 });
  const b = await svc.create(1, { showtime_id: 1, quantity: 5 });
  await rejects(svc.create(2, { showtime_id: 1, quantity: 1 }), 409);
  const cancelled = await svc.cancel(customer(1), b.id);
  assert.equal(cancelled.status, 'cancelled');
  assert.equal(cancelled.can_cancel, false);
  await svc.create(2, { showtime_id: 1, quantity: 5 }); // đặt lại được đủ 5
});

test('hủy vé hai lần -> 400', async () => {
  const { svc } = makeEnv();
  const b = await svc.create(1, { showtime_id: 1, quantity: 1 });
  await svc.cancel(customer(1), b.id);
  await rejects(svc.cancel(customer(1), b.id), 400, /đã được hủy/);
});

test('khách không xem/hủy được vé của người khác (404), admin thì được', async () => {
  const { svc } = makeEnv();
  const b = await svc.create(1, { showtime_id: 1, quantity: 1 });
  await rejects(svc.get(customer(2), b.id), 404);
  await rejects(svc.cancel(customer(2), b.id), 404);
  assert.equal((await svc.get(admin, b.id)).id, b.id);
  assert.equal((await svc.cancel(admin, b.id)).status, 'cancelled');
});

test('khách không hủy được khi còn dưới 60 phút, admin vẫn hủy được', async () => {
  const { svc } = makeEnv({ startInMinutes: 30 });
  const b = await svc.create(1, { showtime_id: 1, quantity: 1 });
  assert.equal(b.can_cancel, false);
  await rejects(svc.cancel(customer(1), b.id), 409, /60 phút/);
  assert.equal((await svc.cancel(admin, b.id)).status, 'cancelled');
});

test('đổi giá suất chiếu sau khi đặt không làm đổi tiền vé cũ', async () => {
  const { svc, db } = makeEnv({ price: 100000 });
  const b = await svc.create(1, { showtime_id: 1, quantity: 2 });
  db.showtimes.get(1).price = 150000;
  const again = await svc.get(customer(1), b.id);
  assert.equal(Number(again.total_price), 200000);
  const b2 = await svc.create(2, { showtime_id: 1, quantity: 1 });
  assert.equal(Number(b2.total_price), 150000);
});

test('đặt đồng thời 12 yêu cầu x 1 vé vào phòng 5 chỗ: đúng 5 thành công', async () => {
  const { svc, db } = makeEnv({ capacity: 5 });
  const results = await Promise.allSettled(Array.from({ length: 12 }, (_, i) => svc.create(i + 1, { showtime_id: 1, quantity: 1 })));
  const okCount = results.filter((r) => r.status === 'fulfilled').length;
  assert.equal(okCount, 5);
  assert.equal(results.filter((r) => r.status === 'rejected' && r.reason.status === 409).length, 7);
  assert.equal(db.bookings.filter((b) => b.status === 'confirmed').reduce((s, b) => s + b.quantity, 0), 5);
});

test('listMine chỉ trả vé của chính người dùng', async () => {
  const { svc } = makeEnv({ capacity: 10 });
  await svc.create(1, { showtime_id: 1, quantity: 1 });
  await svc.create(2, { showtime_id: 1, quantity: 2 });
  const mine = await svc.listMine(2);
  assert.equal(mine.length, 1);
  assert.equal(mine[0].quantity, 2);
  assert.ok(mine[0].code);
});

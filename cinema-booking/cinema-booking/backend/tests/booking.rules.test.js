import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseQuantity, parseId, remainingSeats, calcTotal, canCancel, hasStarted, bookingCode, MAX_PER_BOOKING,
} from '../src/modules/booking/booking.rules.js';

test('parseQuantity chấp nhận số nguyên dương trong giới hạn', () => {
  assert.equal(parseQuantity(3), 3);
  assert.equal(parseQuantity('4'), 4);
  assert.equal(parseQuantity(MAX_PER_BOOKING), MAX_PER_BOOKING);
});
test('parseQuantity từ chối giá trị sai', () => {
  for (const bad of [0, -1, 1.5, 'abc', null, undefined, MAX_PER_BOOKING + 1]) {
    assert.throws(() => parseQuantity(bad), (e) => e.status === 400, `phải từ chối ${bad}`);
  }
});
test('parseId', () => {
  assert.equal(parseId('7'), 7);
  assert.throws(() => parseId('x'));
  assert.throws(() => parseId(0));
});
test('remainingSeats = sức chứa - đã đặt, không âm', () => {
  assert.equal(remainingSeats(50, 30), 20);
  assert.equal(remainingSeats(50, 50), 0);
  assert.equal(remainingSeats(50, 60), 0);
  assert.equal(remainingSeats('50', '10'), 40);
});
test('calcTotal', () => {
  assert.equal(calcTotal(90000, 3), 270000);
  assert.equal(calcTotal('75000', 2), 150000);
});
test('canCancel: hủy được khi còn >= 60 phút', () => {
  const now = new Date('2026-12-05T18:00:00');
  assert.equal(canCancel('2026-12-05 19:00:00', now), true); // đúng 60 phút
  assert.equal(canCancel('2026-12-05 18:59:00', now), false);
  assert.equal(canCancel('2026-12-05 17:00:00', now), false);
});
test('hasStarted', () => {
  const now = new Date('2026-12-05T18:00:00');
  assert.equal(hasStarted('2026-12-05 17:59:00', now), true);
  assert.equal(hasStarted('2026-12-05 18:01:00', now), false);
});
test('bookingCode', () => {
  assert.equal(bookingCode(42), 'BK000042');
});

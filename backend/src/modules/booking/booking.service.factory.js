import { AppError } from '../../utils/AppError.js';
import {
  parseId, parseQuantity, remainingSeats, calcTotal, hasStarted, canCancel, bookingCode, CANCEL_BEFORE_MINUTES,
} from './booking.rules.js';

// Thêm mã vé và cờ can_cancel để frontend không phải tự tính
const decorate = (b) => b && { ...b, code: bookingCode(b.id), can_cancel: b.status === 'confirmed' && canCancel(b.start_time) };

export function createBookingService(repo) {
async function getAccessible(user, id) {
  const booking = await repo.findById(parseId(id, 'Mã vé'));
  // Khách chỉ thấy vé của mình; trả 404 (không phải 403) để không lộ vé của người khác
  if (!booking || (user.role !== 'admin' && booking.user_id !== user.id)) throw new AppError('Không tìm thấy vé', 404);
  return booking;
}

return {
  async create(userId, body = {}) {
    const showtimeId = parseId(body.showtime_id, 'Suất chiếu');
    const quantity = parseQuantity(body.quantity);

    const id = await repo.withTransaction(async (conn) => {
      const showtime = await repo.lockShowtime(conn, showtimeId); // khóa dòng -> kiểm tra chỗ an toàn khi đặt đồng thời
      if (!showtime) throw new AppError('Suất chiếu không tồn tại', 404);
      if (hasStarted(showtime.start_time)) throw new AppError('Suất chiếu đã bắt đầu, không thể đặt vé');

      const remaining = remainingSeats(showtime.capacity, await repo.countBooked(conn, showtime.id));
      if (remaining === 0) throw new AppError('Suất chiếu đã hết chỗ', 409);
      if (quantity > remaining) throw new AppError(`Chỉ còn ${remaining} chỗ trống`, 409);

      return repo.insert(conn, {
        user_id: userId,
        showtime_id: showtime.id,
        quantity,
        unit_price: showtime.price, // chụp lại giá tại thời điểm đặt
        total_price: calcTotal(showtime.price, quantity),
      });
    });
    return decorate(await repo.findById(id));
  },

  async listMine(userId) {
    return (await repo.findByUser(userId)).map(decorate);
  },
  async listAll(filters) {
    return (await repo.findAll(filters)).map(decorate);
  },
  async get(user, id) {
    return decorate(await getAccessible(user, id));
  },
  async cancel(user, id) {
    const booking = await getAccessible(user, id);
    if (booking.status === 'cancelled') throw new AppError('Vé đã được hủy trước đó');
    if (user.role !== 'admin' && !canCancel(booking.start_time)) {
      throw new AppError(`Chỉ được hủy vé trước giờ chiếu ít nhất ${CANCEL_BEFORE_MINUTES} phút`, 409);
    }
    await repo.cancel(booking.id);
    return decorate(await repo.findById(booking.id));
  },
};
}

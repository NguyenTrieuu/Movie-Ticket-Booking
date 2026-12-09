import { AppError } from '../../utils/AppError.js';

export const MAX_PER_BOOKING = 10; // tối đa số vé / 1 lần đặt
export const CANCEL_BEFORE_MINUTES = 60; // khách chỉ được hủy trước giờ chiếu ít nhất 60 phút

export function parseId(value, label = 'Mã') {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new AppError(`${label} không hợp lệ`);
  return n;
}

export function parseQuantity(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new AppError('Số lượng vé phải là số nguyên dương');
  if (n > MAX_PER_BOOKING) throw new AppError(`Mỗi lần đặt tối đa ${MAX_PER_BOOKING} vé`);
  return n;
}

export const remainingSeats = (capacity, booked) => Math.max(0, Number(capacity) - Number(booked));
export const calcTotal = (unitPrice, quantity) => Number(unitPrice) * quantity;

// start_time dạng 'YYYY-MM-DD HH:MM:SS' (giờ địa phương)
export const toDate = (t) => new Date(String(t).replace(' ', 'T'));
export const hasStarted = (startTime, now = new Date()) => toDate(startTime) <= now;
export const canCancel = (startTime, now = new Date()) =>
  toDate(startTime).getTime() - now.getTime() >= CANCEL_BEFORE_MINUTES * 60 * 1000;

export const bookingCode = (id) => 'BK' + String(id).padStart(6, '0');

import { bookingService } from './booking.service.js';
import { asyncHandler, ok } from '../../utils/AppError.js';

export const bookingController = {
  create: asyncHandler(async (req, res) => ok(res, await bookingService.create(req.user.id, req.body), 201)),
  listMine: asyncHandler(async (req, res) => ok(res, await bookingService.listMine(req.user.id))),
  // GET /api/bookings?status=confirmed&date=2026-12-05&showtimeId=3  (admin)
  listAll: asyncHandler(async (req, res) =>
    ok(res, await bookingService.listAll({ status: req.query.status, date: req.query.date, showtimeId: req.query.showtimeId }))),
  get: asyncHandler(async (req, res) => ok(res, await bookingService.get(req.user, req.params.id))),
  cancel: asyncHandler(async (req, res) => ok(res, await bookingService.cancel(req.user, req.params.id))),
};

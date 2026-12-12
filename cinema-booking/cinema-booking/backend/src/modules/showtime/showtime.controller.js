import { showtimeService } from './showtime.service.js';
import { asyncHandler, ok } from '../../utils/AppError.js';

export const showtimeController = {
  // GET /api/showtimes?date=2026-12-05&movieId=1
  list: asyncHandler(async (req, res) => ok(res, await showtimeService.list({ date: req.query.date, movieId: req.query.movieId }))),
  get: asyncHandler(async (req, res) => ok(res, await showtimeService.get(req.params.id))),
  create: asyncHandler(async (req, res) => ok(res, await showtimeService.create(req.body), 201)),
  update: asyncHandler(async (req, res) => ok(res, await showtimeService.update(req.params.id, req.body))),
  remove: asyncHandler(async (req, res) => {
    await showtimeService.remove(req.params.id);
    ok(res, null);
  }),
};

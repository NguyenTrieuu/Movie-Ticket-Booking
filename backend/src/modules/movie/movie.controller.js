import { movieService } from './movie.service.js';
import { asyncHandler, ok } from '../../utils/AppError.js';

// Tầng 3: chỉ đọc req, gọi service, trả res.
export const movieController = {
  list: asyncHandler(async (req, res) => ok(res, await movieService.list(req.query.search || ''))),
  get: asyncHandler(async (req, res) => ok(res, await movieService.get(req.params.id))),
  create: asyncHandler(async (req, res) => ok(res, await movieService.create(req.body), 201)),
  update: asyncHandler(async (req, res) => ok(res, await movieService.update(req.params.id, req.body))),
  remove: asyncHandler(async (req, res) => {
    await movieService.remove(req.params.id);
    ok(res, null);
  }),
};

import { roomService } from './room.service.js';
import { asyncHandler, ok } from '../../utils/AppError.js';

export const roomController = {
  list: asyncHandler(async (req, res) => ok(res, await roomService.list())),
  get: asyncHandler(async (req, res) => ok(res, await roomService.get(req.params.id))),
  create: asyncHandler(async (req, res) => ok(res, await roomService.create(req.body), 201)),
  update: asyncHandler(async (req, res) => ok(res, await roomService.update(req.params.id, req.body))),
  remove: asyncHandler(async (req, res) => {
    await roomService.remove(req.params.id);
    ok(res, null);
  }),
};

import { userService } from './user.service.js';
import { asyncHandler, ok } from '../../utils/AppError.js';

export const userController = {
  register: asyncHandler(async (req, res) => ok(res, await userService.register(req.body), 201)),
  login: asyncHandler(async (req, res) => ok(res, await userService.login(req.body))),
  me: asyncHandler(async (req, res) => ok(res, await userService.me(req.user.id))),
};

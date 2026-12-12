import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';

// Dùng: router.post('/', authenticate, authorize('admin'), controller.create)
export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new AppError('Bạn chưa đăng nhập', 401));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    next(new AppError('Token không hợp lệ hoặc đã hết hạn', 401));
  }
}

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return next(new AppError('Bạn không có quyền thực hiện', 403));
  next();
};

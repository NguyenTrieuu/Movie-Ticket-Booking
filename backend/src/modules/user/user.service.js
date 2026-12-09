import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userRepository } from './user.repository.js';
import { AppError } from '../../utils/AppError.js';

const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

export const userService = {
  async register({ name, email, password } = {}) {
    if (!name?.trim()) throw new AppError('Họ tên là bắt buộc');
    if (!/^\S+@\S+\.\S+$/.test(email || '')) throw new AppError('Email không hợp lệ');
    if (!password || password.length < 6) throw new AppError('Mật khẩu tối thiểu 6 ký tự');
    if (await userRepository.findByEmail(email)) throw new AppError('Email đã được đăng ký', 409);

    const password_hash = await bcrypt.hash(password, 10);
    // Đăng ký công khai luôn là khách hàng, không cho tự chọn role
    const id = await userRepository.create({ name: name.trim(), email, password_hash, role: 'customer' });
    const user = await userRepository.findById(id);
    return { token: signToken(user), user: publicUser(user) };
  },
  async login({ email, password } = {}) {
    const user = await userRepository.findByEmail(email || '');
    if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
      throw new AppError('Sai email hoặc mật khẩu', 401);
    }
    return { token: signToken(user), user: publicUser(user) };
  },
  async me(id) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError('Người dùng không tồn tại', 404);
    return publicUser(user);
  },
};

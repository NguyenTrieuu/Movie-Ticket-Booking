import { roomRepository } from './room.repository.js';
import { AppError } from '../../utils/AppError.js';

function validate(d = {}) {
  if (!d.name?.trim()) throw new AppError('Tên phòng là bắt buộc');
  const cap = Number(d.capacity);
  if (!Number.isInteger(cap) || cap <= 0) throw new AppError('Sức chứa phải là số nguyên dương');
  return { name: d.name.trim(), capacity: cap };
}

export const roomService = {
  list: () => roomRepository.findAll(),
  async get(id) {
    const room = await roomRepository.findById(id);
    if (!room) throw new AppError('Không tìm thấy phòng', 404);
    return room;
  },
  async create(body) {
    return roomRepository.findById(await roomRepository.create(validate(body)));
  },
  async update(id, body) {
    await this.get(id);
    await roomRepository.update(id, validate(body));
    return roomRepository.findById(id);
  },
  async remove(id) {
    await this.get(id);
    await roomRepository.remove(id);
  },
};

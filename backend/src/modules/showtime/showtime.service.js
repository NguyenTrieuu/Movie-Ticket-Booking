import { showtimeRepository } from './showtime.repository.js';
import { movieRepository } from '../movie/movie.repository.js'; // ghép Module 1
import { roomRepository } from '../room/room.repository.js'; // ghép Module 5
import { AppError } from '../../utils/AppError.js';

// 'YYYY-MM-DDTHH:mm' hoặc 'YYYY-MM-DD HH:mm[:ss]' -> 'YYYY-MM-DD HH:mm:00'
function normalizeTime(value) {
  const t = String(value || '').replace('T', ' ').slice(0, 16) + ':00';
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:00$/.test(t)) throw new AppError('Giờ chiếu không hợp lệ (YYYY-MM-DD HH:mm)');
  return t;
}
function addMinutes(t, minutes) {
  const d = new Date(t.replace(' ', 'T') + 'Z'); // cộng bằng UTC để không bị lệch múi giờ
  d.setUTCMinutes(d.getUTCMinutes() + minutes);
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

async function build(body = {}, excludeId = 0) {
  const movie = await movieRepository.findById(body.movie_id);
  if (!movie) throw new AppError('Phim không tồn tại');
  const room = await roomRepository.findById(body.room_id);
  if (!room) throw new AppError('Phòng không tồn tại');
  const price = Number(body.price);
  if (!Number.isFinite(price) || price < 0) throw new AppError('Giá vé không hợp lệ');

  const start_time = normalizeTime(body.start_time);
  const end_time = addMinutes(start_time, movie.duration_minutes);

  if (await showtimeRepository.findOverlap(room.id, start_time, end_time, excludeId)) {
    throw new AppError(`${room.name} đã có suất chiếu trùng giờ trong khoảng ${start_time.slice(0, 16)} - ${end_time.slice(0, 16)}`, 409);
  }
  return { movie_id: movie.id, room_id: room.id, start_time, end_time, price };
}

export const showtimeService = {
  list: (filters) => showtimeRepository.findAll(filters),
  async get(id) {
    const s = await showtimeRepository.findById(id);
    if (!s) throw new AppError('Không tìm thấy suất chiếu', 404);
    return s;
  },
  async create(body) {
    return showtimeRepository.findById(await showtimeRepository.create(await build(body)));
  },
  async update(id, body) {
    await this.get(id);
    await showtimeRepository.update(id, await build(body, Number(id)));
    return showtimeRepository.findById(id);
  },
  async remove(id) {
    await this.get(id);
    await showtimeRepository.remove(id);
  },
};

import { movieRepository } from './movie.repository.js';
import { AppError } from '../../utils/AppError.js';

// Tầng 2: validate + nghiệp vụ. Ném AppError khi sai, không đụng req/res.
function validate(d = {}) {
  if (!d.title?.trim()) throw new AppError('Tên phim là bắt buộc');
  const dur = Number(d.duration_minutes);
  if (!Number.isInteger(dur) || dur <= 0) throw new AppError('Thời lượng phải là số nguyên dương (phút)');
  return {
    title: d.title.trim(),
    description: d.description || null,
    genre: d.genre || null,
    duration_minutes: dur,
    release_date: d.release_date || null,
    poster_url: d.poster_url || null,
  };
}

export const movieService = {
  list: (search) => movieRepository.findAll(search),
  async get(id) {
    const movie = await movieRepository.findById(id);
    if (!movie) throw new AppError('Không tìm thấy phim', 404);
    return movie;
  },
  async create(body) {
    const id = await movieRepository.create(validate(body));
    return movieRepository.findById(id);
  },
  async update(id, body) {
    await this.get(id);
    await movieRepository.update(id, validate(body));
    return movieRepository.findById(id);
  },
  async remove(id) {
    await this.get(id);
    await movieRepository.remove(id);
  },
};

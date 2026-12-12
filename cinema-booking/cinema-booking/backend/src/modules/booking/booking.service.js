import { bookingRepository } from './booking.repository.js';
import { createBookingService } from './booking.service.factory.js';

// Nối service với repository thật (MySQL). Test dùng factory với repository giả.
export const bookingService = createBookingService(bookingRepository);

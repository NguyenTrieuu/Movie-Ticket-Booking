import express from 'express';
import cors from 'cors';
import movieRoutes from './modules/movie/movie.routes.js';
import roomRoutes from './modules/room/room.routes.js';
import showtimeRoutes from './modules/showtime/showtime.routes.js';
import authRoutes from './modules/user/user.routes.js';
import bookingRoutes from './modules/booking/booking.routes.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ success: true, data: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/showtimes', showtimeRoutes);
app.use('/api/bookings', bookingRoutes);

app.use(notFound);
app.use(errorHandler);
export default app;

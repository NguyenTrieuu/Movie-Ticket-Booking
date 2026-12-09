import { Router } from 'express';
import { bookingController as c } from './booking.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';

const router = Router();
router.use(authenticate); // mọi API đặt vé đều phải đăng nhập
router.post('/', c.create);
router.get('/my', c.listMine); // phải đứng trước '/:id'
router.get('/', authorize('admin'), c.listAll);
router.get('/:id', c.get);
router.patch('/:id/cancel', c.cancel);
export default router;

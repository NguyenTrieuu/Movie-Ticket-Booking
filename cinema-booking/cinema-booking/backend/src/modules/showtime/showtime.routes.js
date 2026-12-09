import { Router } from 'express';
import { showtimeController as c } from './showtime.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';

const router = Router();
router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', authenticate, authorize('admin'), c.create);
router.put('/:id', authenticate, authorize('admin'), c.update);
router.delete('/:id', authenticate, authorize('admin'), c.remove);
export default router;

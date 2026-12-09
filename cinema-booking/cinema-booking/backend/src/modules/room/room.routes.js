import { Router } from 'express';
import { roomController as c } from './room.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';

const router = Router();
router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', authenticate, authorize('admin'), c.create);
router.put('/:id', authenticate, authorize('admin'), c.update);
router.delete('/:id', authenticate, authorize('admin'), c.remove);
export default router;

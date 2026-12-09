import { Router } from 'express';
import { userController as c } from './user.controller.js';
import { authenticate } from '../../middlewares/auth.js';

const router = Router();
router.post('/register', c.register);
router.post('/login', c.login);
router.get('/me', authenticate, c.me);
export default router;

import { Router } from 'express';
import { register, login, whoami, logout } from '../controllers/authController';
import { requireAuth } from '../middleware/authMiddleware';

const router: Router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/whoami', requireAuth, whoami);
router.get('/logout', logout);

export default router;

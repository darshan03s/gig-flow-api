import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import { getGigs, createGig } from '../controllers/gigController';

const router: Router = Router();

router.get('/', requireAuth, getGigs);
router.post('/', requireAuth, createGig);

export default router;

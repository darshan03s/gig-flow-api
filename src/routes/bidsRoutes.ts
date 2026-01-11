import { Router } from 'express';
import { createBid, getBidsForGig } from '../controllers/bidsController';
import { requireAuth } from '../middleware/authMiddleware';

const router: Router = Router();

router.get('/:gigId', requireAuth, getBidsForGig);
router.post('/:gigId', requireAuth, createBid);

export default router;

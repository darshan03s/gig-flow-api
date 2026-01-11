import { Router } from 'express';
import { createBid, getBidsForGig, hireBid } from '../controllers/bidsController';
import { requireAuth } from '../middleware/authMiddleware';

const router: Router = Router();

router.get('/:gigId', requireAuth, getBidsForGig);
router.post('/:gigId', requireAuth, createBid);
router.patch('/:bidId/hire', requireAuth, hireBid);

export default router;

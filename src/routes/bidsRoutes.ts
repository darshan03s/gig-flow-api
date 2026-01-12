import { Router } from 'express';
import { createBid, getBidsForGig, hireBid, myBids } from '../controllers/bidsController';
import { requireAuth } from '../middleware/authMiddleware';

const router: Router = Router();

router.get('/:gigId', requireAuth, getBidsForGig);
router.post('/:gigId', requireAuth, createBid);
router.patch('/:bidId/hire', requireAuth, hireBid);
router.get('/', requireAuth, myBids);

export default router;

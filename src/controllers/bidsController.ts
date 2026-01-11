import { Request, Response } from 'express';
import { Bid } from '../models/Bid';
import { Gig } from '../models/Gig';

export async function getBidsForGig(req: Request, res: Response) {
  try {
    const gigId = req.params.gigId;

    if (!gigId) {
      return res.status(400).json({ message: 'Gig ID is required' });
    }

    const gig = await Gig.findById(gigId);

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    if (gig.ownerId.toString() !== req.user!.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const bids = await Bid.find({ gigId });

    return res.status(200).json({ bids });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function createBid(req: Request, res: Response) {
  try {
    const gigId = req.params.gigId as string;
    const { message } = req.body;

    if (!gigId) {
      return res.status(400).json({ message: 'Gig ID is required' });
    }

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const gig = await Gig.findById(gigId);

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    if (gig.ownerId.toString() === req.user!.id) {
      return res.status(403).json({ message: 'Cannot bid on your own gig' });
    }

    const bid = await Bid.create({
      gigId: gigId,
      message,
      status: 'pending',
      freelancerId: req.user!.id
    });

    return res.status(201).json({ bid });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

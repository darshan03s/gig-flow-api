import { Request, Response } from 'express';
import { Bid } from '../models/Bid';
import { Gig } from '../models/Gig';
import mongoose from 'mongoose';
import { io, onlineUsers } from '../index';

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

    const bids = await Bid.find({ gigId }).sort({ createdAt: -1 }).populate('freelancerId', 'name');

    return res.status(200).json({ bids });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function createBid(req: Request, res: Response) {
  try {
    const gigId = req.params.gigId as string;
    const { message, price } = req.body;

    if (!gigId) {
      return res.status(400).json({ message: 'Gig ID is required' });
    }

    if (!price) {
      return res.status(400).json({ message: 'Price is required' });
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
      price,
      status: 'pending',
      freelancerId: req.user!.id
    });

    return res.status(201).json({ bid });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function hireBid(req: Request, res: Response) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const bidId = req.params.bidId as string;

    if (!bidId) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Bid ID is required' });
    }

    if (!mongoose.Types.ObjectId.isValid(bidId)) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Invalid bid id' });
    }

    const bid = await Bid.findById(bidId).session(session);

    if (!bid) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Bid not found' });
    }

    const gig = await Gig.findById(bid.gigId).session(session);

    if (!gig) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Gig not found' });
    }

    if (gig.ownerId.toString() !== req.user!.id) {
      await session.abortTransaction();
      return res.status(403).json({ message: 'Forbidden' });
    }

    if (gig.status === 'assigned') {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Gig already assigned' });
    }

    gig.status = 'assigned';
    await gig.save({ session });

    bid.status = 'hired';
    await bid.save({ session });

    await Bid.updateMany(
      {
        gigId: bid.gigId,
        _id: { $ne: bid._id }
      },
      { status: 'rejected' },
      { session }
    );

    await session.commitTransaction();

    const freelancerSocketId = onlineUsers.get(bid.freelancerId.toString());

    if (freelancerSocketId) {
      io.to(freelancerSocketId).emit('hired', {
        gigId: gig._id.toString(),
        gigTitle: gig.title
      });
    }

    session.endSession();

    return res.status(200).json({
      message: 'Bid hired successfully'
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error(error);
    return res.status(500).json({ message: 'Internal server error' });
  } finally {
    session.endSession();
  }
}

export async function myBids(req: Request, res: Response) {
  try {
    const bids = await Bid.find({ freelancerId: req.user!.id })
      .sort({ createdAt: -1 })
      .populate('gigId', 'title');
    return res.status(200).json({ bids });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

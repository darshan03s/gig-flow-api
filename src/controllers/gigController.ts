import { Request, Response } from 'express';
import { Gig } from '../models/Gig';
import mongoose from 'mongoose';

export async function getGigs(req: Request, res: Response) {
  const search = req.query.search as string | undefined;
  const me = req.query.me === 'true';
  const status = req.query.status as 'open' | 'assigned' | 'all' | undefined;

  const match: Record<string, unknown> = {};

  if (!status || status === 'open') {
    match.status = 'open';
  } else if (status !== 'all') {
    match.status = status;
  }

  if (search) {
    match.title = { $regex: search, $options: 'i' };
  }

  if (me) {
    match.ownerId = new mongoose.Types.ObjectId(req.user!.id);
  }

  const gigs = await Gig.aggregate([
    { $match: match },

    {
      $lookup: {
        from: 'users',
        localField: 'ownerId',
        foreignField: '_id',
        as: 'owner'
      }
    },

    {
      $addFields: {
        ownerName: { $arrayElemAt: ['$owner.name', 0] }
      }
    },

    { $project: { owner: 0 } },

    {
      $lookup: {
        from: 'bids',
        localField: '_id',
        foreignField: 'gigId',
        as: 'bids'
      }
    },

    {
      $addFields: {
        bidCount: { $size: '$bids' }
      }
    },

    { $project: { bids: 0 } },

    { $sort: { createdAt: -1 } }
  ]);

  res.json({ gigs });
}

export async function createGig(req: Request, res: Response) {
  const { title, description, budget } = req.body;

  if (!title || !description || typeof budget !== 'number') {
    return res.status(400).json({ message: 'Missing or invalid data' });
  }

  if (budget <= 0) {
    return res.status(400).json({ message: 'Budget must be positive' });
  }

  const newGig = await Gig.create({
    title,
    description,
    budget,
    status: 'open',
    ownerId: new mongoose.Types.ObjectId(req.user!.id)
  });

  res.status(201).json({ gig: newGig, message: 'Gig created successfully' });
}

import { Request, Response } from 'express';
import { Gig } from '../models/Gig';
import mongoose from 'mongoose';

export async function getGigs(req: Request, res: Response) {
  const search = req.query.search as string | undefined;

  const query: any = { status: 'open' };

  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }

  const gigs = await Gig.find(query).sort({ createdAt: -1 });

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

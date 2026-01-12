import mongoose, { Schema } from 'mongoose';

export type BidStatus = 'pending' | 'hired' | 'rejected';

export interface IBid {
  gigId: mongoose.Types.ObjectId;
  freelancerId: mongoose.Types.ObjectId;
  message: string;
  price: number;
  status: BidStatus;
}

const BidSchema = new Schema<IBid>(
  {
    gigId: {
      type: Schema.Types.ObjectId,
      ref: 'Gig',
      required: true
    },
    freelancerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'hired', 'rejected'],
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
);

BidSchema.index({ gigId: 1 });
BidSchema.index({ freelancerId: 1 });

export const Bid = mongoose.model<IBid>('Bid', BidSchema);

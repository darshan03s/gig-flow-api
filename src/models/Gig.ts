import mongoose, { Schema } from 'mongoose';

export type GigStatus = 'open' | 'assigned';

export interface IGig {
  ownerId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  budget: number;
  status: GigStatus;
}

const GigSchema = new Schema<IGig>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    budget: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ['open', 'assigned'],
      default: 'open'
    }
  },
  {
    timestamps: true
  }
);

GigSchema.index({ title: 'text' });

export const Gig = mongoose.model<IGig>('Gig', GigSchema);

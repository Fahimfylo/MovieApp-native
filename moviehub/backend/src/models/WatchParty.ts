import mongoose, { Schema, Document } from 'mongoose';

export interface IWatchParty extends Document {
  _id: mongoose.Types.ObjectId;
  roomCode: string;
  hostId: mongoose.Types.ObjectId;
  movieId: mongoose.Types.ObjectId;
  status: 'active' | 'ended';
  memberIds: mongoose.Types.ObjectId[];
  finalSnapshot: {
    position: number;
    isPlaying: boolean;
    playbackRate: number;
  } | null;
  createdAt: Date;
  endedAt: Date | null;
}

const watchPartySchema = new Schema<IWatchParty>({
  roomCode: { type: String, required: true, unique: true, index: true },
  hostId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  movieId: { type: Schema.Types.ObjectId, ref: 'Movie', required: true },
  status: { type: String, enum: ['active', 'ended'], default: 'active' },
  memberIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  finalSnapshot: {
    position: Number,
    isPlaying: Boolean,
    playbackRate: Number,
  },
  createdAt: { type: Date, default: Date.now },
  endedAt: { type: Date, default: null },
});

export const WatchParty = mongoose.model<IWatchParty>('WatchParty', watchPartySchema);

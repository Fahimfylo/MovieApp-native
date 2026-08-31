import mongoose, { Schema, Document } from 'mongoose';

export interface IWatchHistory extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  movieId: mongoose.Types.ObjectId;
  position: number;
  duration: number;
  progress: number;
  completed: boolean;
  lastWatchedAt: Date;
}

const watchHistorySchema = new Schema<IWatchHistory>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  movieId: { type: Schema.Types.ObjectId, ref: 'Movie', required: true },
  position: { type: Number, default: 0 },
  duration: { type: Number, default: 0 },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  completed: { type: Boolean, default: false },
  lastWatchedAt: { type: Date, default: Date.now },
});

watchHistorySchema.index({ userId: 1, movieId: 1 }, { unique: true });

export const WatchHistory = mongoose.model<IWatchHistory>('WatchHistory', watchHistorySchema);

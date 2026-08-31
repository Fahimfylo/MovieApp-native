import mongoose, { Schema, Document } from 'mongoose';

export interface IWatchlist extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  movieId: mongoose.Types.ObjectId;
  listName: string;
  addedAt: Date;
}

const watchlistSchema = new Schema<IWatchlist>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  movieId: { type: Schema.Types.ObjectId, ref: 'Movie', required: true },
  listName: { type: String, default: 'default' },
  addedAt: { type: Date, default: Date.now },
});

watchlistSchema.index({ userId: 1, movieId: 1, listName: 1 }, { unique: true });

export const Watchlist = mongoose.model<IWatchlist>('Watchlist', watchlistSchema);

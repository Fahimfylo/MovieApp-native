import mongoose, { Schema, Document } from 'mongoose';

export interface IMovie extends Document {
  _id: mongoose.Types.ObjectId;
  tmdbId: number;
  title: string;
  originalTitle: string;
  overview: string;
  releaseDate: string;
  runtime: number;
  genres: string[];
  posterPath: string;
  backdropPath: string;
  voteAverage: number;
  voteCount: number;
  languages: string[];
  cast: { name: string; character: string; profilePath: string }[];
  crew: { name: string; job: string }[];
  watchProviders: Record<string, { provider: string; type: 'stream' | 'rent' | 'buy'; logoPath: string }[]>;
  playback: {
    source: 'internet_archive' | null;
    iaIdentifier: string | null;
    sourceUrl: string | null;
    duration: number | null;
    qualityAvailable: string[];
    subtitleTracks: { language: string; url: string }[];
    verified: boolean;
    verifiedBy: mongoose.Types.ObjectId | null;
    verifiedAt: Date | null;
    copyrightNote: string;
  };
  lastSyncedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const movieSchema = new Schema<IMovie>(
  {
    tmdbId: { type: Number, required: true, unique: true, index: true },
    title: { type: String, required: true, index: 'text' },
    originalTitle: { type: String, default: '' },
    overview: { type: String, default: '' },
    releaseDate: { type: String, default: '' },
    runtime: { type: Number, default: 0 },
    genres: [{ type: String }],
    posterPath: { type: String, default: '' },
    backdropPath: { type: String, default: '' },
    voteAverage: { type: Number, default: 0 },
    voteCount: { type: Number, default: 0 },
    languages: [{ type: String }],
    cast: [
      {
        name: { type: String },
        character: { type: String },
        profilePath: { type: String },
      },
    ],
    crew: [
      {
        name: { type: String },
        job: { type: String },
      },
    ],
    watchProviders: {
      type: Schema.Types.Mixed,
      default: {},
    },
    playback: {
      source: { type: String, enum: ['internet_archive', null], default: null },
      iaIdentifier: { type: String, default: null },
      sourceUrl: { type: String, default: null },
      duration: { type: Number, default: null },
      qualityAvailable: [{ type: String }],
      subtitleTracks: [
        {
          language: { type: String },
          url: { type: String },
        },
      ],
      verified: { type: Boolean, default: false, index: true },
      verifiedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
      verifiedAt: { type: Date, default: null },
      copyrightNote: { type: String, default: '' },
    },
    lastSyncedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

movieSchema.index({ title: 'text', originalTitle: 'text' });

export const Movie = mongoose.model<IMovie>('Movie', movieSchema);

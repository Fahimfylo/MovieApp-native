import mongoose, { Schema, Document } from 'mongoose';

export interface IChatMessage extends Document {
  _id: mongoose.Types.ObjectId;
  roomCode: string;
  userId: mongoose.Types.ObjectId;
  message: string;
  createdAt: Date;
}

const chatMessageSchema = new Schema<IChatMessage>({
  roomCode: { type: String, required: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

chatMessageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

export const ChatMessage = mongoose.model<IChatMessage>('ChatMessage', chatMessageSchema);

import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  type: 'party_invite' | 'friend_joined' | 'recommendation' | 'system';
  message: string;
  relatedId: mongoose.Types.ObjectId | null;
  read: boolean;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: {
    type: String,
    enum: ['party_invite', 'friend_joined', 'recommendation', 'system'],
    required: true,
  },
  message: { type: String, required: true },
  relatedId: { type: Schema.Types.ObjectId, default: null },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);

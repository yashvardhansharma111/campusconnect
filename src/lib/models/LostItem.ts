import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ILostItem extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  imageUrl?: string;
  postedBy: mongoose.Types.ObjectId;
  foundBy?: mongoose.Types.ObjectId;
  foundByName?: string;
  foundByEmail?: string;
  foundByMessage?: string;
  isFound: boolean;
  foundAt?: Date;
  createdAt: Date;
}

const LostItemSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  imageUrl: {
    type: String,
    required: false,
    default: '',
  },
  postedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  foundBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false,
  },
  foundByName: {
    type: String,
    required: false,
  },
  foundByEmail: {
    type: String,
    required: false,
  },
  foundByMessage: {
    type: String,
    required: false,
  },
  isFound: {
    type: Boolean,
    default: false,
  },
  foundAt: {
    type: Date,
    required: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const LostItem: Model<ILostItem> = mongoose.models.LostItem || mongoose.model<ILostItem>('LostItem', LostItemSchema);

export default LostItem;


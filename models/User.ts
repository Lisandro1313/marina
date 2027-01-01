import mongoose, { type Model } from 'mongoose';

interface UserDoc {
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'user';
}

const userSchema = new mongoose.Schema<UserDoc>({
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
});

export default (mongoose.models.User as Model<UserDoc>) ||
  mongoose.model<UserDoc>('User', userSchema);

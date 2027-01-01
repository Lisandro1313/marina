import mongoose, { type Model } from 'mongoose';

interface LoginAttemptsDoc {
  _id: string;
  count: number;
  expiresAt: Date;
}

const loginAttemptsSchema = new mongoose.Schema<LoginAttemptsDoc>({
  _id: { type: String, required: true },
  count: { type: Number, default: 0 },
  // Mongo borra cada documento cuando llega su fecha.
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default (mongoose.models.LoginAttempts as Model<LoginAttemptsDoc>) ||
  mongoose.model<LoginAttemptsDoc>('LoginAttempts', loginAttemptsSchema);

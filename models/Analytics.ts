import mongoose, { type Model, type Types } from 'mongoose';

interface AnalyticsDoc {
  type: 'visit' | 'view' | 'click';
  visitor?: string;
  country?: string;
  productId?: Types.ObjectId;
  timestamp: Date;
}

const analyticsSchema = new mongoose.Schema<AnalyticsDoc>({
  type: { type: String, enum: ['visit', 'view', 'click'], required: true },
  visitor: String,
  country: String,
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  timestamp: { type: Date, default: Date.now },
});

analyticsSchema.index({ type: 1, timestamp: -1 });

export default (mongoose.models.Analytics as Model<AnalyticsDoc>) ||
  mongoose.model<AnalyticsDoc>('Analytics', analyticsSchema);

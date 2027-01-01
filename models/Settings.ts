import mongoose, { type Model } from 'mongoose';
import type { Settings } from '@/lib/types';

// Hay un solo documento. Lo que falte se completa con lib/default-settings.ts.
const settingsSchema = new mongoose.Schema<Settings>(
  {
    whatsappNumber: String,
    instagramUrl: String,
    bannerText: String,
    heroImages: { type: [String], default: undefined },
    heroTitle: String,
    heroSubtitle: String,
    heroDescription: String,
    footerTitle: String,
    footerSubtitle: String,
    footerDescription: String,
  },
  { timestamps: true }
);

export default (mongoose.models.Settings as Model<Settings>) ||
  mongoose.model<Settings>('Settings', settingsSchema);

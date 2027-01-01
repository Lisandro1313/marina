import mongoose, { type Model } from 'mongoose';
import { CATEGORIES, SIZES, type Product } from '@/lib/types';

type ProductDoc = Omit<Product, '_id'> & { order: number };

const productSchema = new mongoose.Schema<ProductDoc>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    images: { type: [String], required: true },
    category: { type: String, required: true, enum: CATEGORIES },
    style: { type: String, trim: true },
    pattern: { type: String, trim: true },
    stitching: { type: String, trim: true },
    sizes: { type: [String], default: [...SIZES] },
    colors: { type: [String], default: [] },
    stock: { type: Number, default: 0, min: 0 },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ order: 1 });

export default (mongoose.models.Product as Model<ProductDoc>) ||
  mongoose.model<ProductDoc>('Product', productSchema);

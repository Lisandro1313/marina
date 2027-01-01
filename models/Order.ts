import mongoose, { type Model, type Types } from 'mongoose';
import { ORDER_STATUSES, type Order, type OrderItem } from '@/lib/types';

interface OrderDoc extends Omit<Order, '_id' | 'createdAt' | 'items'> {
  items: (OrderItem & { product: Types.ObjectId })[];
  holdsStock?: boolean;
}

// Nombre y precio se copian: el pedido tiene que seguir igual aunque después
// cambie el producto.
const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true },
  productImage: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  size: { type: String, required: true },
});

const orderSchema = new mongoose.Schema<OrderDoc>(
  {
    orderNumber: { type: String, required: true, unique: true },
    items: [orderItemSchema],
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      email: String,
      address: String,
      city: String,
      province: String,
      postalCode: String,
    },
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ORDER_STATUSES, default: 'pendiente' },
    notes: String,
    holdsStock: Boolean,
  },
  { timestamps: true }
);

export default (mongoose.models.Order as Model<OrderDoc>) ||
  mongoose.model<OrderDoc>('Order', orderSchema);

import { randomInt } from 'crypto';
import dbConnect from './mongodb';
import { HttpError } from './http';
import type { OrderSummary } from './types';
import type { OrderInput } from './validation';
import Order from '@/models/Order';
import Product from '@/models/Product';

// Sin 0/O ni 1/I, que se confunden al dictarlos.
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

// Al azar y no correlativo, para que el número no muestre cuántas ventas hubo.
function newOrderNumber() {
  const code = Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]);
  return `BK-${code.join('')}`;
}

// Los nombres y precios salen de la base; del navegador solo se acepta qué y cuánto.
export async function createOrder({ items, customer, notes }: OrderInput): Promise<OrderSummary> {
  await dbConnect();

  const productIds = items.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds }, active: true });

  const orderItems = items.map(({ productId, size, quantity }) => {
    const product = products.find((candidate) => candidate._id.equals(productId));
    if (!product) {
      throw new HttpError(409, 'Un producto del carrito ya no está disponible. Sacalo y probá de nuevo.');
    }
    if (!product.sizes.includes(size)) {
      throw new HttpError(409, `${product.name} no está disponible en talle ${size}`);
    }
    return {
      product: product._id,
      productName: product.name,
      productImage: product.images[0],
      price: product.price,
      quantity,
      size,
    };
  });

  const order = {
    orderNumber: newOrderNumber(),
    items: orderItems,
    customer,
    notes,
    totalAmount: orderItems.reduce((total, item) => total + item.price * item.quantity, 0),
  };
  await Order.create(order);
  return order;
}

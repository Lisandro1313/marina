import { randomInt } from 'crypto';
import dbConnect from './mongodb';
import { HttpError } from './http';
import { returnStock, takeStock } from './stock';
import type { OrderStatus, OrderSummary } from './types';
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

  await takeStock(orderItems);
  try {
    await Order.create({ ...order, holdsStock: true });
  } catch (error) {
    await returnStock(orderItems);
    throw error;
  }
  return order;
}

const notFound = () => new HttpError(404, 'Ese pedido no existe');
const changedMeanwhile = () =>
  new HttpError(409, 'El pedido cambió mientras tanto. Actualizá la página.');

// holdsStock está en el filtro de cada cambio: si dos personas cancelan a la
// vez, solo una encuentra el pedido y el stock vuelve una sola vez.
export async function changeOrderStatus(id: string, status: OrderStatus) {
  await dbConnect();
  const order = await Order.findById(id);
  if (!order) throw notFound();

  // Los pedidos anteriores a este control no tienen holdsStock ni mueven stock.
  if (order.holdsStock === undefined) {
    await Order.updateOne({ _id: id }, { status });
    return;
  }

  const holdsStock = status !== 'cancelado';
  const isReactivated = holdsStock && !order.holdsStock;
  if (isReactivated) await takeStock(order.items);

  const previous = await Order.findOneAndUpdate(
    { _id: id, holdsStock: order.holdsStock },
    { status, holdsStock }
  );
  if (!previous) {
    if (isReactivated) await returnStock(order.items);
    throw changedMeanwhile();
  }
  if (order.holdsStock && !holdsStock) await returnStock(order.items);
}

export async function deleteOrder(id: string) {
  await dbConnect();
  const order = await Order.findByIdAndDelete(id);
  if (!order) throw notFound();

  const wasSent = order.status === 'enviado' || order.status === 'entregado';
  if (order.holdsStock && !wasSent) await returnStock(order.items);
}

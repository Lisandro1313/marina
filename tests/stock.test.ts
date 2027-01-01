import { expect, it, vi } from 'vitest';
import { changeOrderStatus, createOrder, deleteOrder } from '@/lib/orders';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { setupTestDatabase } from './database';
import { validProduct } from './helpers';

setupTestDatabase();

const customer = { name: 'Ana', phone: '11 5555 0000' };

const createProduct = (stock: number, name = 'Caracola') =>
  Product.create({ ...validProduct, name, stock });

const line = (product: { _id: unknown }, quantity: number, size: 'S' | 'M' = 'M') => ({
  productId: String(product._id),
  size,
  quantity,
});

const order = (...items: ReturnType<typeof line>[]) => createOrder({ items, customer });

const stockOf = async (product: { _id: unknown }) => (await Product.findById(product._id))?.stock;

async function createdOrderId() {
  const created = await Order.findOne();
  return created!._id.toString();
}

it('rechaza un producto sin stock', async () => {
  const product = await createProduct(0);
  await expect(order(line(product, 20))).rejects.toMatchObject({
    status: 409,
    message: 'Caracola no tiene stock. Sacalo del pedido para continuar.',
  });
  expect(await Order.countDocuments()).toBe(0);
});

it('suma los talles del mismo producto', async () => {
  const product = await createProduct(3);
  await expect(order(line(product, 2, 'S'), line(product, 2, 'M'))).rejects.toThrow(
    'Stock disponible de Caracola: 3'
  );
  expect(await stockOf(product)).toBe(3);
});

it('dos pedidos simultáneos no se llevan la misma unidad', async () => {
  const product = await createProduct(1);
  const results = await Promise.allSettled([order(line(product, 1)), order(line(product, 1))]);

  expect(results.map(({ status }) => status).sort()).toEqual(['fulfilled', 'rejected']);
  expect(await stockOf(product)).toBe(0);
  expect(await Order.countDocuments()).toBe(1);
});

it('devuelve lo ya descontado si otro producto no alcanza', async () => {
  const available = await createProduct(5);
  const soldOut = await createProduct(0, 'Coral');
  await expect(order(line(available, 2), line(soldOut, 1))).rejects.toThrow('Coral no tiene stock');
  expect(await stockOf(available)).toBe(5);
});

it('devuelve el stock si el pedido no se pudo guardar', async () => {
  const product = await createProduct(5);
  vi.spyOn(Order, 'create').mockRejectedValueOnce(new Error('sin conexión'));
  await expect(order(line(product, 2))).rejects.toThrow('sin conexión');
  expect(await stockOf(product)).toBe(5);
});

it('cancelar dos veces a la vez devuelve el stock una sola vez', async () => {
  const product = await createProduct(5);
  await order(line(product, 2));
  const id = await createdOrderId();

  await Promise.allSettled([changeOrderStatus(id, 'cancelado'), changeOrderStatus(id, 'cancelado')]);
  await changeOrderStatus(id, 'cancelado');
  expect(await stockOf(product)).toBe(5);
});

it('reactivar un pedido vuelve a descontar, si alcanza', async () => {
  const product = await createProduct(2);
  await order(line(product, 2));
  const id = await createdOrderId();

  await changeOrderStatus(id, 'cancelado');
  await changeOrderStatus(id, 'pendiente');
  expect(await stockOf(product)).toBe(0);

  await changeOrderStatus(id, 'cancelado');
  await Product.updateOne({ _id: product._id }, { stock: 1 });
  await expect(changeOrderStatus(id, 'pendiente')).rejects.toMatchObject({ status: 409 });
  expect((await Order.findById(id))?.status).toBe('cancelado');
});

it('borrar devuelve el stock, salvo que el pedido ya se haya enviado', async () => {
  const product = await createProduct(4);
  await order(line(product, 1));
  await deleteOrder(await createdOrderId());
  expect(await stockOf(product)).toBe(4);

  await order(line(product, 1));
  const id = await createdOrderId();
  await changeOrderStatus(id, 'enviado');
  await deleteOrder(id);
  expect(await stockOf(product)).toBe(3);
});

it('cancelar un pedido anterior al control de stock no suma unidades', async () => {
  const product = await createProduct(2);
  await order(line(product, 1));
  const id = await createdOrderId();
  await Order.updateOne({ _id: id }, { $unset: { holdsStock: 1 } });

  await changeOrderStatus(id, 'cancelado');
  expect(await stockOf(product)).toBe(1);
  expect((await Order.findById(id))?.status).toBe('cancelado');
});

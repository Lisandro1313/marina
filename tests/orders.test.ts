import { describe, expect, it } from 'vitest';
import { POST } from '@/app/api/orders/route';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { setupTestDatabase } from './database';
import { jsonRequest, validProduct } from './helpers';

setupTestDatabase();

const customer = { name: 'Ana', phone: '11 5555 0000' };

// Cada pedido sale de otra IP para no chocar con el límite de uso.
let lastIp = 0;
const sendOrder = (body: unknown) => POST(jsonRequest(body, `10.1.0.${++lastIp}`));

async function createProduct(changes = {}) {
  const product = await Product.create({ ...validProduct, ...changes });
  return product._id.toString();
}

describe('POST /api/orders', () => {
  it('usa el precio de la base aunque el navegador mande otro', async () => {
    const productId = await createProduct({ price: 52000, stock: 2 });
    const response = await sendOrder({
      items: [{ productId, size: 'M', quantity: 2, price: 1 }],
      customer,
      totalAmount: 1,
      status: 'entregado',
    });

    expect(response.status).toBe(201);
    expect((await response.json()).totalAmount).toBe(104000);

    const order = await Order.findOne();
    expect(order?.totalAmount).toBe(104000);
    expect(order?.items[0].price).toBe(52000);
    expect(order?.status).toBe('pendiente');
    expect(order?.orderNumber).toMatch(/^BK-[2-9A-HJ-NP-Z]{6}$/);
  });

  it('arma el mensaje de WhatsApp con el detalle', async () => {
    const productId = await createProduct();
    const response = await sendOrder({ items: [{ productId, size: 'S', quantity: 1 }], customer });
    const { whatsappUrl, orderNumber } = await response.json();

    const message = new URL(whatsappUrl).searchParams.get('text');
    expect(message).toContain(orderNumber);
    expect(message).toContain('1 x Caracola (talle S)');
  });

  it('rechaza productos ocultos', async () => {
    const productId = await createProduct({ active: false });
    const response = await sendOrder({ items: [{ productId, size: 'M', quantity: 1 }], customer });
    expect(response.status).toBe(409);
    expect(await Order.countDocuments()).toBe(0);
  });

  it('rechaza un talle que el producto no tiene', async () => {
    const productId = await createProduct({ sizes: ['S'] });
    const response = await sendOrder({ items: [{ productId, size: 'XL', quantity: 1 }], customer });
    expect(response.status).toBe(409);
  });

  it.each([
    ['cantidad negativa', { size: 'M', quantity: -3 }],
    ['cantidad con decimales', { size: 'M', quantity: 1.5 }],
    ['operador de Mongo como id', { productId: { $ne: null }, size: 'M', quantity: 1 }],
  ])('rechaza %s', async (_name, item) => {
    const productId = await createProduct();
    const response = await sendOrder({ items: [{ productId, ...item }], customer });
    expect(response.status).toBe(400);
    expect(await Order.countDocuments()).toBe(0);
  });

  it('rechaza un cuerpo que no es JSON', async () => {
    expect((await sendOrder('{roto')).status).toBe(400);
  });

  it('corta después de cinco pedidos desde la misma IP', async () => {
    const sendFromSameIp = () => POST(jsonRequest({}, '10.2.0.1'));
    for (let attempt = 0; attempt < 5; attempt++) await sendFromSameIp();
    expect((await sendFromSameIp()).status).toBe(429);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PATCH } from '@/app/api/orders/[id]/route';
import { DELETE, PUT } from '@/app/api/products/[id]/route';
import { POST as REORDER } from '@/app/api/products/reorder/route';
import { POST } from '@/app/api/products/route';
import { PUT as SAVE_SETTINGS } from '@/app/api/settings/route';
import { POST as UPLOAD } from '@/app/api/upload/route';
import { DEFAULT_SETTINGS } from '@/lib/default-settings';
import { getActiveProducts, getSettings } from '@/lib/store';
import Product from '@/models/Product';
import { setupTestDatabase } from './database';
import { jsonRequest, validProduct, withId } from './helpers';
import { signInAs } from './session';

vi.mock('next-auth/next', () => ({ getServerSession: vi.fn() }));

setupTestDatabase();
beforeEach(() => signInAs('admin'));

describe('productos', () => {
  it('crea, edita y borra', async () => {
    const created = await POST(jsonRequest(validProduct));
    expect(created.status).toBe(201);
    const { id } = await created.json();

    await PUT(jsonRequest({ ...validProduct, price: 60000 }), withId(id));
    expect((await Product.findById(id))?.price).toBe(60000);

    expect((await DELETE(jsonRequest({}), withId(id))).status).toBe(204);
    expect((await DELETE(jsonRequest({}), withId(id))).status).toBe(404);
  });

  it('editar sin mandar el stock no pisa lo que descontó un pedido', async () => {
    const product = await Product.create({ ...validProduct, stock: 3 });
    const changes: Partial<typeof validProduct> = { ...validProduct, name: 'Otro nombre' };
    delete changes.stock;
    expect((await PUT(jsonRequest(changes), withId(product._id.toString()))).status).toBe(200);
    expect(await Product.findById(product._id)).toMatchObject({ name: 'Otro nombre', stock: 3 });
  });

  it('no acepta imágenes de otros sitios ni precios en cero', async () => {
    const foreignImage = { ...validProduct, images: ['https://ejemplo.com/foto.jpg'] };
    expect((await POST(jsonRequest(foreignImage))).status).toBe(400);
    expect((await POST(jsonRequest({ ...validProduct, price: 0 }))).status).toBe(400);
  });

  it('guarda el orden y no muestra los ocultos', async () => {
    const [first, second] = await Product.create([
      { ...validProduct, name: 'Primero', order: 0 },
      { ...validProduct, name: 'Segundo', order: 1 },
      { ...validProduct, name: 'Oculto', order: 2, active: false },
    ]);
    await REORDER(jsonRequest({ productIds: [second._id, first._id] }));

    const names = (await getActiveProducts()).map((product) => product.name);
    expect(names).toEqual(['Segundo', 'Primero']);
  });
});

it('rechaza un estado de pedido que no existe', async () => {
  const response = await PATCH(
    jsonRequest({ status: 'regalado' }),
    withId('64b000000000000000000001')
  );
  expect(response.status).toBe(400);
});

describe('configuración', () => {
  it('guarda los cambios y descarta campos desconocidos', async () => {
    const input = { ...DEFAULT_SETTINGS, heroTitle: 'Verano', isAdmin: true };
    expect((await SAVE_SETTINGS(jsonRequest(input))).status).toBe(200);

    const settings = await getSettings();
    expect(settings.heroTitle).toBe('Verano');
    expect(settings).not.toHaveProperty('isAdmin');
  });

  it('no acepta un enlace javascript: como Instagram', async () => {
    const input = { ...DEFAULT_SETTINGS, instagramUrl: 'javascript:alert(1)' };
    expect((await SAVE_SETTINGS(jsonRequest(input))).status).toBe(400);
  });
});

it('rechaza un archivo que dice ser imagen y no lo es', async () => {
  const body = new FormData();
  body.append('file', new File(['<script>'], 'foto.jpg', { type: 'image/jpeg' }));
  const response = await UPLOAD(new Request('http://localhost', { method: 'POST', body }));
  expect(response.status).toBe(415);
});

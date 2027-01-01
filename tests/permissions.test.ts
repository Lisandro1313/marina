import { getServerSession } from 'next-auth/next';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as orderById from '@/app/api/orders/[id]/route';
import * as productById from '@/app/api/products/[id]/route';
import * as reorder from '@/app/api/products/reorder/route';
import * as products from '@/app/api/products/route';
import * as settings from '@/app/api/settings/route';
import * as upload from '@/app/api/upload/route';
import { setupTestDatabase } from './database';
import { jsonRequest, withId } from './helpers';
import { signInAs } from './session';

vi.mock('next-auth/next', () => ({ getServerSession: vi.fn() }));

setupTestDatabase();

const id = '64b000000000000000000001';

const adminRoutes: [string, () => Promise<Response>][] = [
  ['POST /api/products', () => products.POST(jsonRequest({}))],
  ['PUT /api/products/:id', () => productById.PUT(jsonRequest({}), withId(id))],
  ['DELETE /api/products/:id', () => productById.DELETE(jsonRequest({}), withId(id))],
  ['POST /api/products/reorder', () => reorder.POST(jsonRequest({}))],
  ['PATCH /api/orders/:id', () => orderById.PATCH(jsonRequest({}), withId(id))],
  ['DELETE /api/orders/:id', () => orderById.DELETE(jsonRequest({}), withId(id))],
  ['PUT /api/settings', () => settings.PUT(jsonRequest({}))],
  ['POST /api/upload', () => upload.POST(jsonRequest({}))],
];

describe.each(adminRoutes)('%s', (_name, callRoute) => {
  beforeEach(() => vi.mocked(getServerSession).mockReset());

  it('responde 401 sin sesión', async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    expect((await callRoute()).status).toBe(401);
  });

  it('responde 403 si la cuenta no es admin', async () => {
    await signInAs('user');
    expect((await callRoute()).status).toBe(403);
  });
});

it('ninguna ruta devuelve pedidos ni datos de clientes', () => {
  expect(orderById).not.toHaveProperty('GET');
});

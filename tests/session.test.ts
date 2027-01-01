import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { requireAdmin, requireAdminPage } from '@/lib/auth';
import User from '@/models/User';
import { setupTestDatabase } from './database';
import { openSession, renewToken, signInAs } from './session';

vi.mock('next-auth/next', () => ({ getServerSession: vi.fn() }));
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirige a ${path}`);
  },
}));

setupTestDatabase();

let admin: Awaited<ReturnType<typeof signInAs>>;
beforeEach(async () => {
  admin = await signInAs('admin');
});
afterEach(() => vi.useRealTimers());

async function expectNoAccess(status: number) {
  await expect(requireAdmin()).rejects.toMatchObject({ status });
  await expect(requireAdminPage()).rejects.toThrow('redirige a /admin/login');
}

it('deja pasar a la cuenta admin', async () => {
  await expect(requireAdmin()).resolves.toBeUndefined();
  await expect(requireAdminPage()).resolves.toBeUndefined();
});

it('corta la sesión abierta si se borra la cuenta', async () => {
  await User.deleteOne({ _id: admin.account._id });
  await expectNoAccess(401);
});

it('corta la sesión abierta si cambia la clave', async () => {
  await User.updateOne({ _id: admin.account._id }, { password: 'otro-hash' });
  await expectNoAccess(401);
});

it('corta la sesión abierta si la cuenta pierde el rol', async () => {
  await User.updateOne({ _id: admin.account._id }, { role: 'user' });
  await expectNoAccess(403);
});

it('vence a las ocho horas del ingreso aunque la sesión se renueve', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: admin.token.loginAt! + 8 * 60 * 60 * 1000 });
  await openSession(await renewToken(admin.token));
  await expectNoAccess(401);
});

it('no acepta sesiones anteriores a este control', async () => {
  await openSession({ sub: admin.account._id.toString() });
  await expectNoAccess(401);
});

it('el token no lleva el hash de la clave', () => {
  expect(JSON.stringify(admin.token)).not.toContain(admin.account.password);
});

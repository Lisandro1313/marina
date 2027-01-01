import bcrypt from 'bcryptjs';
import { beforeEach, expect, it } from 'vitest';
import { checkCredentials } from '@/lib/auth';
import User from '@/models/User';
import { setupTestDatabase } from './database';

setupTestDatabase();

beforeEach(async () => {
  const password = await bcrypt.hash('una-clave-larga', 4);
  await User.create({ email: 'admin@test.com', password, name: 'Admin', role: 'admin' });
});

it('acepta la clave correcta sin importar las mayúsculas del email', async () => {
  const account = await User.findOne();
  const user = await checkCredentials(' Admin@Test.com ', 'una-clave-larga', '10.3.0.1');
  expect(user?.id).toBe(account?.id);
  expect(JSON.stringify(user)).not.toContain(account?.password);
});

it('responde igual con una clave mala y con un email que no existe', async () => {
  expect(await checkCredentials('admin@test.com', 'otra', '10.3.0.2')).toBeNull();
  expect(await checkCredentials('nadie@test.com', 'otra', '10.3.0.2')).toBeNull();
});

it('no deja pasar operadores de Mongo', async () => {
  expect(await checkCredentials({ $ne: null }, 'una-clave-larga', '10.3.0.3')).toBeNull();
});

it('bloquea después de ocho intentos desde la misma IP', async () => {
  for (let attempt = 0; attempt < 8; attempt++) {
    await checkCredentials('admin@test.com', 'mala', '10.3.0.4');
  }
  await expect(checkCredentials('admin@test.com', 'una-clave-larga', '10.3.0.4')).rejects.toThrow(
    'demasiados intentos'
  );
});

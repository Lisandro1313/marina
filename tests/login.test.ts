import bcrypt from 'bcryptjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { checkCredentials } from '@/lib/auth';
import { countLoginAttempt } from '@/lib/login-attempts';
import LoginAttempts from '@/models/LoginAttempts';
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

describe('límite por cuenta', () => {
  let lastIp = 0;
  const tryLogin = (password: string, device?: string) =>
    checkCredentials('admin@test.com', password, `10.4.0.${++lastIp}`, device);

  async function exhaustAccount() {
    for (let attempt = 0; attempt < 10; attempt++) await tryLogin('mala');
  }

  it('frena aunque cada intento llegue desde otra IP', async () => {
    await exhaustAccount();
    await expect(tryLogin('una-clave-larga')).rejects.toThrow('demasiados intentos');
  });

  it('cuenta bien los intentos simultáneos', async () => {
    const results = await Promise.allSettled(Array.from({ length: 15 }, () => tryLogin('mala')));
    expect(results.filter(({ status }) => status === 'rejected')).toHaveLength(5);
  });

  it('un extraño no deja afuera a la dueña en un navegador conocido', async () => {
    const login = await tryLogin('una-clave-larga');
    await exhaustAccount();
    expect(await tryLogin('una-clave-larga', login?.deviceToken)).not.toBeNull();
  });

  it('un navegador conocido también tiene límite y se olvida al cambiar la clave', async () => {
    const device = (await tryLogin('una-clave-larga'))?.deviceToken;
    for (let attempt = 0; attempt < 10; attempt++) await tryLogin('mala', device);
    await expect(tryLogin('una-clave-larga', device)).rejects.toThrow('demasiados intentos');

    await User.updateOne({}, { password: await bcrypt.hash('clave-nueva-larga', 4) });
    await exhaustAccount();
    await expect(tryLogin('clave-nueva-larga', device)).rejects.toThrow('demasiados intentos');
  });

  it('el bloqueo termina solo a los quince minutos', async () => {
    const start = 1_800_000_000_000;
    for (let attempt = 0; attempt < 10; attempt++) await countLoginAttempt('cuenta', start);
    await expect(countLoginAttempt('cuenta', start)).rejects.toThrow('demasiados intentos');
    await expect(countLoginAttempt('cuenta', start + 15 * 60 * 1000)).resolves.toBeTypeOf('function');
  });

  it('Mongo borra los contadores viejos', async () => {
    await LoginAttempts.init();
    const indexes = await LoginAttempts.collection.indexes();
    expect(indexes).toContainEqual(
      expect.objectContaining({ key: { expiresAt: 1 }, expireAfterSeconds: 0 })
    );
  });
});

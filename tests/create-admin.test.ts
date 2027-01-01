import { spawnSync } from 'node:child_process';
import { beforeEach, expect, it } from 'vitest';
import User from '@/models/User';
import { setupTestDatabase } from './database';

setupTestDatabase();

const runScript = (...args: string[]) => {
  const env = { ...process.env, ADMIN_LOGIN: 'nueva@test.com', ADMIN_PASSWORD: 'clave-de-prueba-larga' };
  const { stdout, stderr, status } = spawnSync('node', ['scripts/create-admin.mjs', ...args], {
    env,
    encoding: 'utf8',
  });
  return { output: stdout + stderr, status };
};

const emails = async () => (await User.find().sort({ email: 1 })).map(({ email }) => email);

beforeEach(async () => {
  await User.create({ email: 'vieja@test.com', password: 'x', name: 'Vieja', role: 'admin' });
});

it('avisa si hay otra cuenta admin y no la toca', async () => {
  const { output, status } = runScript();
  expect(status).toBe(0);
  expect(output).toContain('node scripts/create-admin.mjs --delete vieja@test.com');
  expect(await emails()).toEqual(['nueva@test.com', 'vieja@test.com']);
});

it('borra solo la cuenta indicada', async () => {
  runScript();
  expect(runScript('--delete', 'vieja@test.com').status).toBe(0);
  expect(await emails()).toEqual(['nueva@test.com']);
});

it('no borra la única cuenta admin', async () => {
  expect(runScript('--delete', 'vieja@test.com').status).toBe(1);
  expect(await emails()).toEqual(['vieja@test.com']);
});

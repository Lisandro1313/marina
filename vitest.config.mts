import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  test: {
    env: { NEXTAUTH_SECRET: 'secreto-de-prueba' },
    include: ['tests/**/*.test.ts'],
    // Las pruebas de la API comparten la base.
    fileParallelism: false,
  },
});

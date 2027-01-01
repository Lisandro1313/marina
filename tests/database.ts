import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import dbConnect from '@/lib/mongodb';

const uri = process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/marina_test';

// Las pruebas vacían la base: solo se permite una que esté en esta máquina.
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/\w*test$/.test(uri)) {
  throw new Error('TEST_MONGODB_URI tiene que ser local y terminar en "test"');
}

export function setupTestDatabase() {
  beforeAll(async () => {
    process.env.MONGODB_URI = uri;
    await dbConnect();
    // Los índices se crean en segundo plano: se espera a que estén todos.
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  });

  beforeEach(async () => {
    await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));
  });

  afterAll(() => mongoose.disconnect());
}

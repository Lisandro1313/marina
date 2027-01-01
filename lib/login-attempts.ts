import { createHash } from 'crypto';
import { HttpError } from './http';
import LoginAttempts from '@/models/LoginAttempts';

const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

// Está en Mongo para que todas las instancias del servidor compartan la cuenta.
// Suma antes de mirar la clave: así dos intentos simultáneos no se pisan.
export async function countLoginAttempt(account: string, now = Date.now()) {
  const window = Math.floor(now / WINDOW_MS);
  const _id = `${createHash('sha256').update(account).digest('hex')}:${window}`;

  const attempts = await LoginAttempts.findOneAndUpdate(
    { _id },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * WINDOW_MS) } },
    { upsert: true, returnDocument: 'after' }
  );
  if (attempts.count > MAX_ATTEMPTS) {
    throw new HttpError(429, 'Hiciste demasiados intentos. Esperá unos minutos.');
  }
  return () => LoginAttempts.deleteOne({ _id });
}

import { HttpError } from './http';

// En memoria: cada instancia del servidor cuenta por separado.
const hits = new Map<string, number[]>();

export function rateLimit(key: string, max: number, windowMs: number, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= max) {
    throw new HttpError(429, 'Hiciste demasiados intentos. Esperá unos minutos.');
  }
  hits.set(key, [...recent, now]);

  if (hits.size > 5000) hits.clear();
}

// En Vercel, x-real-ip lo escribe la plataforma y el cliente no puede falsearlo.
export function clientIp(headers: Headers) {
  return (
    headers.get('x-real-ip') ?? headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local'
  );
}

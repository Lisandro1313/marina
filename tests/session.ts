import type { Session, User as AuthUser } from 'next-auth';
import type { JWT } from 'next-auth/jwt';
import { getServerSession } from 'next-auth/next';
import { vi } from 'vitest';
import { authOptions, passwordVersion } from '@/lib/auth';
import User from '@/models/User';

// Arma la sesión con los callbacks reales. Las pruebas que lo usan reemplazan
// getServerSession, que necesita un pedido de Next.
export async function signInAs(role: 'admin' | 'user') {
  const account = await User.create({
    email: `${role}@test.com`,
    password: 'hash-de-prueba',
    name: 'Prueba',
    role,
  });
  const user = { id: account._id.toString(), passwordVersion: passwordVersion(account.password) };
  const token = await renewToken({}, user);
  await openSession(token);
  return { account, token };
}

export const renewToken = (token: JWT, user?: AuthUser) =>
  Promise.resolve(authOptions.callbacks!.jwt!({ token, user } as never)) as Promise<JWT>;

export async function openSession(token: JWT) {
  const session = await authOptions.callbacks!.session!({
    session: { expires: '', user: {} },
    token,
  } as never);
  vi.mocked(getServerSession).mockResolvedValue(session as Session);
}

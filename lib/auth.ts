import { createHash } from 'crypto';
import type { NextAuthOptions } from 'next-auth';
import { getServerSession } from 'next-auth/next';
import CredentialsProvider from 'next-auth/providers/credentials';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import dbConnect from './mongodb';
import { HttpError } from './http';
import { clientIp, rateLimit } from './rate-limit';
import User from '@/models/User';

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const EIGHT_HOURS = 8 * 60 * 60;

// Hash de una clave descartada. Si el email no existe se compara contra este,
// para que la respuesta tarde lo mismo y no delate qué cuentas hay.
const DUMMY_HASH = '$2b$10$UlmqhQQazy4zOQuHCeKwYOA3twSQCtKgQdEhUjbOCARJ.r8UpwK/a';

// Cambia cuando cambia la clave, sin revelar nada del hash guardado.
export const passwordVersion = (passwordHash: string) =>
  createHash('sha256').update(passwordHash).digest('hex').slice(0, 16);

export async function checkCredentials(email: unknown, password: unknown, ip: string) {
  // Sin este control, un email como { $ne: null } llegaría a Mongo como operador.
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  rateLimit(`login:${ip}`, 8, FIFTEEN_MINUTES);

  await dbConnect();
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const passwordMatches = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
  if (!user || !passwordMatches) return null;

  return { id: user._id.toString(), passwordVersion: passwordVersion(user.password) };
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: { email: { type: 'email' }, password: { type: 'password' } },
      authorize: (credentials, request) =>
        checkCredentials(
          credentials?.email,
          credentials?.password,
          clientIp(new Headers(request.headers as Record<string, string>))
        ),
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (!user) return token;
      return { sub: user.id, passwordVersion: user.passwordVersion, loginAt: Date.now() };
    },
    session({ session, token }) {
      const { sub: id, passwordVersion, loginAt } = token;
      return { expires: session.expires, user: { id, passwordVersion, loginAt } };
    },
  },
  pages: { signIn: '/admin/login' },
  session: { strategy: 'jwt', maxAge: EIGHT_HOURS },
  secret: process.env.NEXTAUTH_SECRET,
};

// El token solo dice quién entró y cuándo. El permiso se busca en la base cada
// vez, para que borrar la cuenta o cambiar la clave corte las sesiones abiertas.
async function findSessionUser() {
  const session = await getServerSession(authOptions);
  const claims = session?.user;

  // NextAuth renueva la sesión con el uso; loginAt no cambia y le pone un tope.
  const isRecent = Date.now() - (claims?.loginAt ?? 0) < EIGHT_HOURS * 1000;
  if (!claims?.id || !isRecent) return null;

  await dbConnect();
  const user = await User.findById(claims.id);
  const isSamePassword = user && passwordVersion(user.password) === claims.passwordVersion;
  return isSamePassword ? user : null;
}

export async function requireAdmin() {
  const user = await findSessionUser();
  if (!user) throw new HttpError(401, 'Iniciá sesión para continuar');
  if (user.role !== 'admin') throw new HttpError(403, 'Tu cuenta no tiene permiso');
}

// Va en cada página del panel y no en el layout: el layout no se vuelve a
// ejecutar al navegar entre páginas.
export async function requireAdminPage() {
  const user = await findSessionUser();
  if (user?.role !== 'admin') redirect('/admin/login');
}

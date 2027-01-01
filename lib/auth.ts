import { createHash, createHmac, timingSafeEqual } from 'crypto';
import type { NextAuthOptions } from 'next-auth';
import { getServerSession } from 'next-auth/next';
import CredentialsProvider from 'next-auth/providers/credentials';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import dbConnect from './mongodb';
import { HttpError } from './http';
import { countLoginAttempt } from './login-attempts';
import { clientIp, rateLimit } from './rate-limit';
import User from '@/models/User';

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const EIGHT_HOURS = 8 * 60 * 60;
const SIX_MONTHS = 180 * 24 * 60 * 60;
const DEVICE_COOKIE = 'marina-dispositivo';

// Hash de una clave descartada. Si el email no existe se compara contra este,
// para que la respuesta tarde lo mismo y no delate qué cuentas hay.
const DUMMY_HASH = '$2b$10$UlmqhQQazy4zOQuHCeKwYOA3twSQCtKgQdEhUjbOCARJ.r8UpwK/a';

// Cambia cuando cambia la clave, sin revelar nada del hash guardado.
export const passwordVersion = (passwordHash: string) =>
  createHash('sha256').update(passwordHash).digest('hex').slice(0, 16);

// Marca un navegador donde la dueña ya entró. Deja de valer si cambia la clave.
export const deviceToken = (email: string, passwordHash: string) =>
  createHmac('sha256', process.env.NEXTAUTH_SECRET!).update(`${email}:${passwordHash}`).digest('hex');

function isSameToken(received: string, expected: string) {
  const [a, b] = [Buffer.from(received), Buffer.from(expected)];
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function checkCredentials(
  email: unknown,
  password: unknown,
  ip: string,
  device = ''
) {
  // Sin este control, un email como { $ne: null } llegaría a Mongo como operador.
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  rateLimit(`login:${ip}`, 8, FIFTEEN_MINUTES);

  await dbConnect();
  const account = email.trim().toLowerCase();
  const user = await User.findOne({ email: account });

  // Los navegadores conocidos cuentan aparte: si un extraño agota los intentos
  // de la cuenta, la dueña igual puede entrar desde el suyo.
  const isKnownDevice = !!user && isSameToken(device, deviceToken(user.email, user.password));
  const clearAttempts = await countLoginAttempt(`${isKnownDevice ? 'device' : 'account'}:${account}`);

  const passwordMatches = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
  if (!user || !passwordMatches) return null;

  await clearAttempts();
  return {
    id: user._id.toString(),
    passwordVersion: passwordVersion(user.password),
    deviceToken: deviceToken(user.email, user.password),
  };
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: { email: { type: 'email' }, password: { type: 'password' } },
      async authorize(credentials, request) {
        const cookieStore = await cookies();
        const user = await checkCredentials(
          credentials?.email,
          credentials?.password,
          clientIp(new Headers(request.headers as Record<string, string>)),
          cookieStore.get(DEVICE_COOKIE)?.value
        );
        if (!user) return null;

        cookieStore.set(DEVICE_COOKIE, user.deviceToken, {
          httpOnly: true,
          sameSite: 'strict',
          secure: process.env.NODE_ENV === 'production',
          path: '/api/auth',
          maxAge: SIX_MONTHS,
        });
        return { id: user.id, passwordVersion: user.passwordVersion };
      },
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

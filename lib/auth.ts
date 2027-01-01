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

export async function checkCredentials(email: unknown, password: unknown, ip: string) {
  // Sin este control, un email como { $ne: null } llegaría a Mongo como operador.
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  rateLimit(`login:${ip}`, 8, FIFTEEN_MINUTES);

  await dbConnect();
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const passwordMatches = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
  if (!user || !passwordMatches) return null;

  return { id: user._id.toString(), email: user.email, name: user.name, role: user.role };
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
      if (user) token.role = user.role;
      return token;
    },
    session({ session, token }) {
      session.user.role = token.role;
      return session;
    },
  },
  pages: { signIn: '/admin/login' },
  session: { strategy: 'jwt', maxAge: EIGHT_HOURS },
  secret: process.env.NEXTAUTH_SECRET,
};

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new HttpError(401, 'Iniciá sesión para continuar');
  if (session.user.role !== 'admin') throw new HttpError(403, 'Tu cuenta no tiene permiso');
}

// Va en cada página del panel y no en el layout: el layout no se vuelve a
// ejecutar al navegar entre páginas.
export async function requireAdminPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'admin') redirect('/admin/login');
}

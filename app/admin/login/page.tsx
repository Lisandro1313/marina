'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError('');

    const result = await signIn('credentials', {
      email: form.get('email'),
      password: form.get('password'),
      redirect: false,
    }).catch(() => undefined);

    if (result?.ok) {
      router.replace('/admin/productos');
      router.refresh();
      return;
    }
    setError(loginErrorMessage(result?.error));
    setLoading(false);
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-foam px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white p-8">
        <h1 className="text-4xl">Administración</h1>
        <p className="mt-2 text-ink-soft">Marina Bikinis</p>
        <label className="mt-8 block">
          <span className="field-label">Email</span>
          <input name="email" type="email" required autoComplete="username" className="field" />
        </label>
        <label className="mt-4 block">
          <span className="field-label">Contraseña</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="field"
          />
        </label>
        {error && (
          <p role="alert" className="mt-4 border-l-4 border-coral bg-foam p-3">
            {error}
          </p>
        )}
        <button type="submit" disabled={loading} className="button mt-6 w-full">
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
        <Link href="/" className="mt-4 block text-center underline">
          Volver a la tienda
        </Link>
      </form>
    </main>
  );
}

function loginErrorMessage(error?: string | null) {
  if (error === 'CredentialsSignin') return 'El email o la contraseña no son correctos.';
  if (error?.startsWith('Hiciste demasiados intentos')) return error;
  return 'No se pudo iniciar sesión. Probá de nuevo en un rato.';
}

'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-4 py-24">
      <h1 className="text-5xl">No pudimos cargar esta página</h1>
      <p className="mt-4 text-ink-soft">
        Es un problema nuestro, no de tu conexión. Probá de nuevo en unos minutos.
      </p>
      <button onClick={reset} className="button mt-8">
        Volver a intentar
      </button>
    </main>
  );
}

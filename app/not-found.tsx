import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24">
      <h1 className="text-5xl">No encontramos esa página</h1>
      <p className="mt-4 text-ink-soft">
        Puede que el producto ya no esté a la venta o que el enlace esté mal copiado.
      </p>
      <Link href="/productos" className="button mt-8">
        Ver la colección
      </Link>
    </main>
  );
}

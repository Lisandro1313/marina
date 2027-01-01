'use client';

import { signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const SECTIONS = [
  { href: '/admin/productos', label: 'Productos' },
  { href: '/admin/pedidos', label: 'Pedidos' },
  { href: '/admin/estadisticas', label: 'Estadísticas' },
  { href: '/admin/configuracion', label: 'Configuración' },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Panel" className="bg-ink text-white md:min-h-dvh">
      <p className="px-4 pt-5 font-display text-2xl font-extrabold [font-stretch:75%]">
        MARINA
      </p>
      <ul className="flex flex-wrap gap-x-1 p-2 md:mt-4 md:flex-col">
        {SECTIONS.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname.startsWith(href) ? 'page' : undefined}
              className="block px-3 py-2.5 font-semibold hover:bg-white/10 aria-[current=page]:bg-white aria-[current=page]:text-ink"
            >
              {label}
            </Link>
          </li>
        ))}
        <li>
          <Link href="/" target="_blank" className="block px-3 py-2.5 hover:bg-white/10">
            Ver la tienda
          </Link>
        </li>
        <li>
          <button
            onClick={() => signOut({ callbackUrl: '/admin/login' })}
            className="w-full px-3 py-2.5 text-left hover:bg-white/10"
          >
            Salir
          </button>
        </li>
      </ul>
    </nav>
  );
}

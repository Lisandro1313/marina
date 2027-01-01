import type { Metadata } from 'next';
import { Bricolage_Grotesque, Figtree } from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
  axes: ['wdth'],
});

const figtree = Figtree({ variable: '--font-figtree', subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'Marina Bikinis de autora',
    template: '%s | Marina Bikinis',
  },
  description: 'Bikinis de autora bordados a mano, con envíos a todo el país.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body className={`${bricolage.variable} ${figtree.variable} antialiased`}>{children}</body>
    </html>
  );
}

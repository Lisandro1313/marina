import Link from 'next/link';
import { FaInstagram, FaWhatsapp } from 'react-icons/fa';
import type { Settings } from '@/lib/types';
import { whatsappUrl } from '@/lib/whatsapp';

export default function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-display text-4xl font-extrabold [font-stretch:75%]">
            {settings.footerTitle}
          </p>
          <p className="mt-3 text-white/85">{settings.footerSubtitle}</p>
          <p className="text-white/85">{settings.footerDescription}</p>
        </div>
        <ul className="space-y-3">
          <li>
            <Link href="/productos" className="hover:underline">
              Colección
            </Link>
          </li>
          <li>
            <Link href="/sobre-nosotros" className="hover:underline">
              La marca
            </Link>
          </li>
          <li>
            <Link href="/admin" className="text-white/70 hover:underline">
              Administración
            </Link>
          </li>
        </ul>
        <ul className="space-y-3">
          <li>
            <a
              href={whatsappUrl(settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:underline"
            >
              <FaWhatsapp aria-hidden /> WhatsApp
            </a>
          </li>
          <li>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:underline"
            >
              <FaInstagram aria-hidden /> Instagram
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}

import type { Settings } from '@/lib/types';
import { whatsappUrl } from '@/lib/whatsapp';

export default function CatalogUnavailable({ settings }: { settings: Settings }) {
  return (
    <div className="bg-foam p-6 sm:p-10" role="status">
      <h3 className="text-3xl">El catálogo no está disponible en este momento</h3>
      <p className="mt-3 max-w-prose text-ink-soft">
        Mientras lo resolvemos podés ver los últimos modelos en Instagram o pedirlos por WhatsApp.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          className="button button-whatsapp"
          href={whatsappUrl(settings.whatsappNumber, 'Hola! Quiero ver los modelos disponibles')}
          target="_blank"
          rel="noopener noreferrer"
        >
          Pedir por WhatsApp
        </a>
        <a
          className="button button-light"
          href={settings.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver Instagram
        </a>
      </div>
    </div>
  );
}

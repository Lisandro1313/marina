'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { sendJson } from '@/lib/api-client';
import type { Settings } from '@/lib/types';
import FormField from './FormField';
import ImageField from './ImageField';

export default function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter();
  const [heroImages, setHeroImages] = useState(settings.heroImages);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));

    setSaving(true);
    setMessage('');
    try {
      await sendJson('PUT', '/api/settings', { ...fields, heroImages });
      setMessage('Cambios guardados.');
      router.refresh();
    } catch (reason) {
      setMessage((reason as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const fieldProps = (name: Exclude<keyof Settings, 'heroImages'>) => ({
    name,
    defaultValue: settings[name],
  });

  return (
    <form onSubmit={handleSubmit} className="mt-8 max-w-3xl space-y-10">
      <section className="grid gap-5 sm:grid-cols-2">
        <h2 className="text-2xl sm:col-span-2">Contacto</h2>
        <FormField
          label="WhatsApp"
          required
          inputMode="numeric"
          hint="Con código de país y sin espacios"
          {...fieldProps('whatsappNumber')}
        />
        <FormField label="Instagram" required type="url" {...fieldProps('instagramUrl')} />
      </section>

      <section className="grid gap-5 sm:grid-cols-2">
        <h2 className="text-2xl sm:col-span-2">Portada</h2>
        <FormField label="Título" required {...fieldProps('heroTitle')} />
        <FormField label="Subtítulo" required {...fieldProps('heroSubtitle')} />
        <label className="sm:col-span-2">
          <span className="field-label">Texto</span>
          <textarea rows={3} className="field" {...fieldProps('heroDescription')} />
        </label>
        <div className="sm:col-span-2">
          <FormField
            label="Franja superior"
            hint="Hasta tres avisos, separados con ✦"
            {...fieldProps('bannerText')}
          />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="field-label">Fotos, hasta tres</legend>
          <ImageField images={heroImages} max={3} onChange={setHeroImages} />
        </fieldset>
      </section>

      <section className="grid gap-5 sm:grid-cols-2">
        <h2 className="text-2xl sm:col-span-2">Pie de página</h2>
        <FormField label="Título" required {...fieldProps('footerTitle')} />
        <FormField label="Subtítulo" {...fieldProps('footerSubtitle')} />
        <FormField label="Texto" {...fieldProps('footerDescription')} />
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={saving} className="button">
          {saving ? 'Guardando...' : 'Guardar cambios'}
        </button>
        <p role="status">{message}</p>
      </div>
    </form>
  );
}

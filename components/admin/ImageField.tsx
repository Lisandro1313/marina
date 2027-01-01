'use client';

import Image from 'next/image';
import { useState, type ChangeEvent } from 'react';
import { readResponse } from '@/lib/api-client';
import { shrinkImage } from '@/lib/shrink-image';

interface ImageFieldProps {
  images: string[];
  max: number;
  onChange: (images: string[]) => void;
}

export default function ImageField({ images, max, onChange }: ImageFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const body = new FormData();
      body.append('file', await shrinkImage(file));
      const response = await fetch('/api/upload', { method: 'POST', body });
      const { url } = await readResponse<{ url: string }>(response);
      onChange([...images, url]);
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setUploading(false);
      input.value = '';
    }
  };

  return (
    <div>
      <ul className="flex flex-wrap gap-3">
        {images.map((image, index) => (
          <li key={image}>
            <Image
              src={image}
              alt={`Foto ${index + 1}`}
              width={112}
              height={140}
              className="h-35 w-28 object-cover"
            />
            <button
              type="button"
              onClick={() => onChange(images.filter((other) => other !== image))}
              className="py-2 text-coral underline"
            >
              Quitar
            </button>
          </li>
        ))}
      </ul>
      {images.length < max && (
        <label className="mt-2 block">
          <span className="field-label">{uploading ? 'Subiendo...' : 'Agregar foto'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            disabled={uploading}
            className="field"
          />
        </label>
      )}
      {error && (
        <p role="alert" className="mt-2 text-coral">
          {error}
        </p>
      )}
    </div>
  );
}

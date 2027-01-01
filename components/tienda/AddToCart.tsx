'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { trackEvent } from '@/lib/track';
import type { Product } from '@/lib/types';
import { whatsappUrl } from '@/lib/whatsapp';
import { useCart } from './CartProvider';

const BUST_BY_SIZE = { S: '80 a 84 cm', M: '85 a 89 cm', L: '90 a 94 cm', XL: '95 a 99 cm' };

export default function AddToCart({ product, whatsappNumber }: { product: Product; whatsappNumber: string }) {
  const { add } = useCart();
  const [size, setSize] = useState('');
  const [message, setMessage] = useState<'' | 'missing-size' | 'added'>('');

  const handleAdd = () => {
    if (!size) {
      setMessage('missing-size');
      return;
    }
    add(product, size);
    setMessage('added');
  };

  return (
    <div className="mt-8">
      <fieldset>
        <legend className="field-label">Talle</legend>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((option) => (
            <label
              key={option}
              className="flex h-12 min-w-14 cursor-pointer items-center justify-center border border-ink px-4 font-semibold has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sea"
            >
              <input
                type="radio"
                name="size"
                value={option}
                checked={size === option}
                onChange={() => {
                  setSize(option);
                  setMessage('');
                }}
                className="sr-only"
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>

      <details className="mt-4">
        <summary className="w-fit underline">Guía de talles</summary>
        <table className="mt-3 w-full max-w-xs text-left">
          <thead>
            <tr className="border-b border-line">
              <th className="py-2">Talle</th>
              <th className="py-2">Busto</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(BUST_BY_SIZE).map(([name, bust]) => (
              <tr key={name} className="border-b border-line">
                <td className="py-2">{name}</td>
                <td className="py-2">{bust}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>

      <div className="mt-6 grid gap-3">
        <button onClick={handleAdd} disabled={product.stock === 0} className="button">
          {product.stock === 0 ? 'Sin stock' : 'Agregar al pedido'}
        </button>
        <a
          href={whatsappUrl(whatsappNumber, `Hola! Quiero consultar por ${product.name}`)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('click', product._id)}
          className="button button-light"
        >
          <FaWhatsapp aria-hidden /> Consultar por WhatsApp
        </a>
      </div>

      <p role="status" className="mt-3 min-h-6">
        {message === 'missing-size' && <span className="text-coral">Elegí un talle primero.</span>}
        {message === 'added' && (
          <>
            Agregaste el talle {size}.{' '}
            <Link href="/checkout" className="font-semibold underline">
              Ver tu pedido
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { sendJson } from '@/lib/api-client';
import { formatPrice } from '@/lib/format';
import CartLines from './CartLines';
import { useCart } from './CartProvider';

interface OrderResult {
  orderNumber: string;
  totalAmount: number;
  whatsappUrl: string;
}

export default function Checkout() {
  const { cart, loaded, clear } = useCart();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<OrderResult | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { notes, ...customer } = Object.fromEntries(new FormData(event.currentTarget));
    const items = cart.map(({ productId, size, quantity }) => ({ productId, size, quantity }));

    setSending(true);
    setError('');
    try {
      setResult(await sendJson<OrderResult>('POST', '/api/orders', { items, customer, notes }));
      clear();
      window.scrollTo(0, 0);
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setSending(false);
    }
  };

  if (result) return <OrderSent result={result} />;
  if (!loaded) return <h1 className="text-5xl md:text-7xl">Tu pedido</h1>;

  if (cart.length === 0) {
    return (
      <>
        <h1 className="text-5xl md:text-7xl">Tu pedido está vacío</h1>
        <p className="mt-4 text-ink-soft">Elegí un modelo y el talle, y lo vas a ver acá.</p>
        <Link href="/productos" className="button mt-8">
          Ver la colección
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="text-5xl md:text-7xl">Tu pedido</h1>
      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        <CartLines />
        <form onSubmit={handleSubmit}>
          <h2 className="text-3xl">Tus datos</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <TextField name="name" label="Nombre y apellido" autoComplete="name" required wide />
            <TextField name="phone" label="Teléfono" type="tel" autoComplete="tel" required />
            <TextField name="email" label="Email (opcional)" type="email" autoComplete="email" />
            <TextField
              name="address"
              label="Dirección de envío (opcional)"
              autoComplete="street-address"
              wide
            />
            <TextField name="city" label="Ciudad (opcional)" autoComplete="address-level2" />
            <TextField name="province" label="Provincia (opcional)" autoComplete="address-level1" />
            <TextField name="postalCode" label="Código postal (opcional)" autoComplete="postal-code" />
            <label className="sm:col-span-2">
              <span className="field-label">Notas (opcional)</span>
              <textarea name="notes" rows={3} maxLength={500} className="field" />
            </label>
          </div>
          {error && (
            <p role="alert" className="mt-4 border-l-4 border-coral bg-foam p-4">
              {error}
            </p>
          )}
          <button type="submit" disabled={sending} className="button mt-6 w-full">
            {sending ? 'Guardando el pedido...' : 'Confirmar pedido'}
          </button>
          <p className="mt-3 text-sm text-ink-soft">
            No se cobra nada ahora. El pago y el envío se arreglan por WhatsApp.
          </p>
        </form>
      </div>
    </>
  );
}

function OrderSent({ result }: { result: OrderResult }) {
  return (
    <div className="max-w-2xl">
      <h1 className="text-5xl md:text-7xl">Guardamos tu pedido</h1>
      <p className="mt-6 text-lg">
        Número <strong>{result.orderNumber}</strong>, total{' '}
        <strong>{formatPrice(result.totalAmount)}</strong>.
      </p>
      <p className="mt-2 text-ink-soft">
        Mandanos el pedido por WhatsApp para arreglar el pago y el envío. El mensaje ya está
        escrito.
      </p>
      <a
        href={result.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="button button-whatsapp mt-8"
      >
        <FaWhatsapp aria-hidden /> Enviar por WhatsApp
      </a>
    </div>
  );
}

interface TextFieldProps {
  name: string;
  label: string;
  type?: string;
  autoComplete: string;
  required?: boolean;
  wide?: boolean;
}

function TextField({ label, wide, type = 'text', ...inputProps }: TextFieldProps) {
  return (
    <label className={wide ? 'sm:col-span-2' : undefined}>
      <span className="field-label">{label}</span>
      <input type={type} maxLength={200} className="field" {...inputProps} />
    </label>
  );
}

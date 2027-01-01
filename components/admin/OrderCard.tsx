'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { sendJson } from '@/lib/api-client';
import { capitalize, formatDateTime, formatPrice } from '@/lib/format';
import { ORDER_STATUSES, type Order } from '@/lib/types';
import { whatsappUrl } from '@/lib/whatsapp';

export default function OrderCard({ order }: { order: Order }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { customer } = order;
  const address = [customer.address, customer.city, customer.province, customer.postalCode]
    .filter(Boolean)
    .join(', ');

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await action();
      router.refresh();
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = () => {
    if (!confirm(`¿Borrar el pedido ${order.orderNumber}? No se puede deshacer.`)) return;
    run(() => sendJson('DELETE', `/api/orders/${order._id}`));
  };

  return (
    <li className="border border-line p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl">{order.orderNumber}</h2>
          <p className="text-ink-soft">{formatDateTime(order.createdAt)}</p>
        </div>
        <label className="flex items-center gap-3">
          <span className="font-semibold">Estado</span>
          <select
            value={order.status}
            disabled={busy}
            onChange={(event) => {
              const status = event.target.value;
              run(() => sendJson('PATCH', `/api/orders/${order._id}`, { status }));
            }}
            className="field"
          >
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {capitalize(status)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div>
          <ul className="space-y-1">
            {order.items.map((item, index) => (
              <li key={index} className="flex justify-between gap-4">
                <span>
                  {item.quantity} x {item.productName}, talle {item.size}
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t border-line pt-3 font-semibold">
            <span>Total</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </p>
        </div>
        <div className="space-y-1">
          <p className="font-semibold">{customer.name}</p>
          <p>{customer.phone}</p>
          {customer.email && <p className="break-words">{customer.email}</p>}
          {address && <p>{address}</p>}
          {order.notes && <p className="text-ink-soft">Notas: {order.notes}</p>}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-coral">
          {error}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-5">
        <a
          href={whatsappUrl(
            customer.phone,
            `Hola ${customer.name}! Te escribo por tu pedido ${order.orderNumber}`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="button button-whatsapp"
        >
          <FaWhatsapp aria-hidden /> Escribirle
        </a>
        <button onClick={handleDelete} disabled={busy} className="text-coral underline">
          Borrar pedido
        </button>
      </div>
    </li>
  );
}

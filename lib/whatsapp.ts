import { formatPrice } from './format';
import type { OrderSummary } from './types';

export function whatsappUrl(phone: string, message?: string) {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

export function orderMessage({ orderNumber, items, customer, totalAmount, notes }: OrderSummary) {
  const address = [customer.address, customer.city, customer.province, customer.postalCode]
    .filter(Boolean)
    .join(', ');

  const lines = [
    `Hola! Hice el pedido ${orderNumber}`,
    '',
    ...items.map(
      (item) =>
        `${item.quantity} x ${item.productName} (talle ${item.size}): ` +
        formatPrice(item.price * item.quantity)
    ),
    `Total: ${formatPrice(totalAmount)}`,
    '',
    `Nombre: ${customer.name}`,
    `Teléfono: ${customer.phone}`,
  ];
  if (address) lines.push(`Envío: ${address}`);
  if (notes) lines.push(`Notas: ${notes}`);

  return lines.join('\n');
}

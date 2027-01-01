import { Resend } from 'resend';
import { formatPrice } from './format';
import type { OrderSummary } from './types';
import { whatsappUrl } from './whatsapp';

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

export function orderEmailHtml({ orderNumber, items, customer, totalAmount, notes }: OrderSummary) {
  const details = {
    Nombre: customer.name,
    Teléfono: customer.phone,
    Email: customer.email,
    Envío: [customer.address, customer.city, customer.province].filter(Boolean).join(', '),
    Notas: notes,
  };
  const detailRows = Object.entries(details)
    .map(([label, value]) => (value ? `<p><strong>${label}:</strong> ${escapeHtml(value)}</p>` : ''))
    .join('');

  const itemRows = items
    .map(
      (item) =>
        `<li>${item.quantity} x ${escapeHtml(item.productName)} (talle ${item.size}): ` +
        `${formatPrice(item.price * item.quantity)}</li>`
    )
    .join('');

  const replyUrl = whatsappUrl(
    customer.phone,
    `Hola ${customer.name}! Te escribo por tu pedido ${orderNumber}`
  );

  return `
    <div style="max-width:560px;margin:auto;font-family:Arial,sans-serif;color:#0e2f36">
      <h1 style="font-size:22px">Pedido ${orderNumber}</h1>
      <ul>${itemRows}</ul>
      <p style="font-size:18px"><strong>Total: ${formatPrice(totalAmount)}</strong></p>
      ${detailRows}
      <p><a href="${escapeHtml(replyUrl)}">Responder por WhatsApp</a></p>
    </div>`;
}

// Nunca lanza: si el aviso falla, el pedido ya está guardado.
export async function notifyOrder(order: OrderSummary) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ADMIN_EMAIL;
  if (!apiKey || !to) return;

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.EMAIL_FROM ?? 'Marina Bikinis <pedidos@marinabikinis.com>',
      to,
      subject: `Nuevo pedido ${order.orderNumber}`,
      html: orderEmailHtml(order),
    });
    if (error) console.error('No se pudo enviar el aviso del pedido:', error);
  } catch (error) {
    console.error('No se pudo enviar el aviso del pedido:', error);
  }
}

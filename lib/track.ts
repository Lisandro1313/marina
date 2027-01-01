// Las estadísticas no son importantes para quien compra: si fallan, no se avisa.
export function trackEvent(type: 'visit' | 'view' | 'click', productId?: string) {
  fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, productId }),
    keepalive: true,
  }).catch(() => {});
}

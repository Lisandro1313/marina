const pesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

export const formatPrice = (amount: number) => pesos.format(amount);

export const formatDateTime = (date: string) =>
  new Date(date).toLocaleString('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Argentina/Buenos_Aires',
  });

export const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

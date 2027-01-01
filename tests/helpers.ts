export const jsonRequest = (body: unknown, ip = '10.0.0.1') =>
  new Request('http://localhost/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-real-ip': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

export const withId = (id: string) => ({ params: Promise.resolve({ id }) });

export const validProduct = {
  name: 'Caracola',
  description: 'Bordada con caracoles',
  price: 52000,
  images: ['/marina/foto.jpeg'],
  category: 'bikini' as const,
  sizes: ['S', 'M'],
  colors: ['Marrón'],
  stock: 1,
  active: true,
};

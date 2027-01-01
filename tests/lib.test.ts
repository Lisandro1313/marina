import { describe, expect, it } from 'vitest';
import { visitorId } from '@/lib/analytics';
import { addItem, cartTotal, countItems, MAX_QUANTITY, setQuantity } from '@/lib/cart';
import { filterProducts, NO_FILTERS } from '@/lib/catalog';
import { orderEmailHtml } from '@/lib/email';
import { rateLimit } from '@/lib/rate-limit';
import type { Product } from '@/lib/types';
import { validProduct } from './helpers';

const caracola: Product = { ...validProduct, _id: '1', style: 'Triángulo' };
const monte: Product = { ...validProduct, _id: '2', name: 'Monte', price: 30000, category: 'tankini' };

describe('carrito', () => {
  it('suma unidades del mismo talle y separa los distintos', () => {
    let cart = addItem([], caracola, 'M');
    cart = addItem(cart, caracola, 'M');
    cart = addItem(cart, caracola, 'S');

    expect(cart.map((item) => item.quantity)).toEqual([2, 1]);
    expect(countItems(cart)).toBe(3);
    expect(cartTotal(cart)).toBe(156000);
  });

  it('saca el producto al llegar a cero y respeta el máximo', () => {
    const cart = addItem([], caracola, 'M');
    expect(setQuantity(cart, '1', 'M', 0)).toEqual([]);
    expect(setQuantity(cart, '1', 'M', 500)[0].quantity).toBe(MAX_QUANTITY);
  });
});

describe('filtros del catálogo', () => {
  const names = (filters: Partial<typeof NO_FILTERS>) =>
    filterProducts([caracola, monte], { ...NO_FILTERS, ...filters }).map(({ name }) => name);

  it('busca sin tildes ni mayúsculas', () => {
    expect(names({ search: 'TRIANGULO' })).toEqual(['Caracola']);
  });

  it('combina categoría, precio, favoritos y orden', () => {
    expect(names({ category: 'tankini' })).toEqual(['Monte']);
    expect(names({ maxPrice: 40000 })).toEqual(['Monte']);
    expect(names({ onlyIds: ['1'] })).toEqual(['Caracola']);
    expect(names({ sort: 'menor-precio' })).toEqual(['Monte', 'Caracola']);
  });
});

it('el mail del pedido escapa el HTML que escriba el cliente', () => {
  const html = orderEmailHtml({
    orderNumber: 'BK-AAAAAA',
    items: [],
    customer: { name: '<img src=x onerror=alert(1)>', phone: '1155550000' },
    totalAmount: 0,
  });
  expect(html).not.toContain('<img');
  expect(html).toContain('&lt;img');
});

it('el límite de uso se libera cuando pasa la ventana', () => {
  rateLimit('prueba', 1, 1000, 0);
  expect(() => rateLimit('prueba', 1, 1000, 500)).toThrow();
  expect(() => rateLimit('prueba', 1, 1000, 1500)).not.toThrow();
});

it('el identificador de visita cambia cada día y no contiene la IP', () => {
  const headers = new Headers({ 'x-real-ip': '10.9.8.7' });
  const today = visitorId(headers, new Date('2027-01-01'));
  expect(visitorId(headers, new Date('2027-01-01'))).toBe(today);
  expect(visitorId(headers, new Date('2027-01-02'))).not.toBe(today);
  expect(today).not.toContain('10.9.8.7');
});

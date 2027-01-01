import type { Product } from './types';

export const MAX_QUANTITY = 20;

// El nombre y el precio son solo para mostrar el carrito: el precio que vale
// lo calcula el servidor al crear el pedido.
export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
  name: string;
  price: number;
  image: string;
}

const isSameItem = (item: CartItem, productId: string, size: string) =>
  item.productId === productId && item.size === size;

export function addItem(cart: CartItem[], product: Product, size: string): CartItem[] {
  const existing = cart.find((item) => isSameItem(item, product._id, size));
  if (existing) return setQuantity(cart, product._id, size, existing.quantity + 1);

  return [
    ...cart,
    {
      productId: product._id,
      size,
      quantity: 1,
      name: product.name,
      price: product.price,
      image: product.images[0],
    },
  ];
}

export function setQuantity(
  cart: CartItem[],
  productId: string,
  size: string,
  quantity: number
): CartItem[] {
  return cart
    .map((item) =>
      isSameItem(item, productId, size)
        ? { ...item, quantity: Math.min(quantity, MAX_QUANTITY) }
        : item
    )
    .filter((item) => item.quantity > 0);
}

export const countItems = (cart: CartItem[]) =>
  cart.reduce((total, item) => total + item.quantity, 0);

export const cartTotal = (cart: CartItem[]) =>
  cart.reduce((total, item) => total + item.price * item.quantity, 0);

'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useStoredState } from '@/hooks/useStoredState';
import { addItem, setQuantity, type CartItem } from '@/lib/cart';
import type { Product } from '@/lib/types';

interface CartContextValue {
  cart: CartItem[];
  loaded: boolean;
  add: (product: Product, size: string) => void;
  changeQuantity: (productId: string, size: string, quantity: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart, loaded] = useStoredState<CartItem[]>('marina-carrito', []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loaded,
        add: (product, size) => setCart((current) => addItem(current, product, size)),
        changeQuantity: (productId, size, quantity) =>
          setCart((current) => setQuantity(current, productId, size, quantity)),
        clear: () => setCart([]),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart se usa dentro de CartProvider');
  return context;
}

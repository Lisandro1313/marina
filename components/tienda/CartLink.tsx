'use client';

import Link from 'next/link';
import { FiShoppingBag } from 'react-icons/fi';
import { countItems } from '@/lib/cart';
import { useCart } from './CartProvider';

export default function CartLink() {
  const { cart } = useCart();
  const count = countItems(cart);

  return (
    <Link
      href="/checkout"
      className="relative flex h-11 w-11 items-center justify-center hover:text-coral"
      aria-label={`Tu pedido, ${count} ${count === 1 ? 'producto' : 'productos'}`}
    >
      <FiShoppingBag className="text-2xl" aria-hidden />
      {count > 0 && (
        <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1 text-xs font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FiMinus, FiPlus } from 'react-icons/fi';
import { cartTotal, MAX_QUANTITY } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import { useCart } from './CartProvider';

export default function CartLines() {
  const { cart, changeQuantity } = useCart();

  return (
    <div>
      <ul className="border-t border-line">
        {cart.map(({ productId, size, quantity, name, price, image }) => (
          <li key={`${productId}-${size}`} className="flex gap-4 border-b border-line py-5">
            <Image src={image} alt="" width={96} height={120} className="h-30 w-24 object-cover" />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-3">
                <Link href={`/productos/${productId}`} className="font-semibold hover:underline">
                  {name}
                </Link>
                <span className="shrink-0 font-semibold">{formatPrice(price * quantity)}</span>
              </div>
              <p className="text-ink-soft">Talle {size}</p>
              <div className="mt-3 flex items-center gap-4">
                <div className="flex items-center border border-ink">
                  <button
                    onClick={() => changeQuantity(productId, size, quantity - 1)}
                    aria-label={`Quitar una unidad de ${name}`}
                    className="flex h-11 w-11 items-center justify-center hover:bg-foam"
                  >
                    <FiMinus aria-hidden />
                  </button>
                  <span className="w-8 text-center" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    onClick={() => changeQuantity(productId, size, quantity + 1)}
                    disabled={quantity >= MAX_QUANTITY}
                    aria-label={`Sumar una unidad de ${name}`}
                    className="flex h-11 w-11 items-center justify-center hover:bg-foam disabled:opacity-40"
                  >
                    <FiPlus aria-hidden />
                  </button>
                </div>
                <button
                  onClick={() => changeQuantity(productId, size, 0)}
                  className="py-2 text-ink-soft underline"
                >
                  Sacar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-5 flex justify-between text-xl font-semibold">
        <span>Total</span>
        <span>{formatPrice(cartTotal(cart))}</span>
      </p>
      <p className="text-ink-soft">El envío se calcula aparte.</p>
    </div>
  );
}

import type { Metadata } from 'next';
import Checkout from '@/components/tienda/Checkout';

export const metadata: Metadata = { title: 'Tu pedido' };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
      <Checkout />
    </div>
  );
}

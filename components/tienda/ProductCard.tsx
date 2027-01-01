import Image from 'next/image';
import Link from 'next/link';
import { capitalize, formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';

export default function ProductCard({ product }: { product: Product }) {
  const [frontImage, backImage] = product.images;
  const sizes = '(min-width: 1024px) 25vw, 50vw';

  return (
    <Link href={`/productos/${product._id}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-foam">
        <Image src={frontImage} alt="" fill sizes={sizes} className="object-cover" />
        {backImage && (
          <Image
            src={backImage}
            alt=""
            fill
            sizes={sizes}
            className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
      </div>
      <h3 className="mt-3 font-sans text-base font-semibold leading-snug [font-stretch:100%] group-hover:underline">
        {product.name}
      </h3>
      <p className="text-sm text-ink-soft">{capitalize(product.category)}</p>
      <p className="mt-1 font-semibold">{formatPrice(product.price)}</p>
      {product.stock === 0 && <p className="text-sm text-coral">Sin stock</p>}
    </Link>
  );
}

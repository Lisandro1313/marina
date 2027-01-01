import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AddToCart from '@/components/tienda/AddToCart';
import ProductGallery from '@/components/tienda/ProductGallery';
import TrackEvent from '@/components/tienda/TrackEvent';
import { capitalize, formatPrice } from '@/lib/format';
import { getProduct, getSettingsOrDefaults } from '@/lib/store';

interface Props {
  params: Promise<{ id: string }>;
}

async function getVisibleProduct({ params }: Props) {
  const product = await getProduct((await params).id);
  if (!product?.active) notFound();
  return product;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const product = await getVisibleProduct(props);
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: { images: product.images.slice(0, 1) },
  };
}

export default async function ProductPage(props: Props) {
  const product = await getVisibleProduct(props);
  const { whatsappNumber } = await getSettingsOrDefaults();

  const details = [
    ['Estilo', product.style],
    ['Estampado', product.pattern],
    ['Costuras', product.stitching],
    ['Colores', product.colors.join(', ')],
  ].filter(([, value]) => value);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-10">
      <TrackEvent type="view" productId={product._id} />
      <nav aria-label="Ruta" className="mb-6 text-ink-soft">
        <Link href="/productos" className="underline">
          Colección
        </Link>{' '}
        / {capitalize(product.category)}
      </nav>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[3fr_2fr] lg:gap-14">
        <ProductGallery name={product.name} images={product.images} />
        <div>
          <h1 className="text-4xl md:text-5xl">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold">{formatPrice(product.price)}</p>
          <p className="mt-5 max-w-prose whitespace-pre-line text-ink-soft">
            {product.description}
          </p>
          <AddToCart product={product} whatsappNumber={whatsappNumber} />
          {details.length > 0 && (
            <dl className="mt-8 border-t border-line">
              {details.map(([label, value]) => (
                <div key={label} className="flex gap-4 border-b border-line py-3">
                  <dt className="w-28 shrink-0 font-semibold">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}

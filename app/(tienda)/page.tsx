import Image from 'next/image';
import Link from 'next/link';
import CatalogUnavailable from '@/components/tienda/CatalogUnavailable';
import ProductCard from '@/components/tienda/ProductCard';
import TrackEvent from '@/components/tienda/TrackEvent';
import { getActiveProducts, getSettingsOrDefaults } from '@/lib/store';

export default async function HomePage() {
  const settings = await getSettingsOrDefaults();
  const products = await getActiveProducts().catch((error) => {
    console.error('No se pudo leer el catálogo:', error);
    return null;
  });

  return (
    <>
      <TrackEvent type="visit" />

      <section className="bg-foam">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-8 md:grid-cols-2 md:gap-12 md:py-14">
          <div>
            <h1 className="text-[clamp(4.5rem,13vw,10rem)] font-extrabold uppercase leading-[0.82] [font-stretch:75%]">
              {settings.heroTitle}
            </h1>
            <p className="mt-4 font-display text-2xl font-semibold text-coral sm:text-3xl">
              {settings.heroSubtitle}
            </p>
            <p className="mt-4 whitespace-pre-line text-lg text-ink-soft">
              {settings.heroDescription}
            </p>
            <Link href="/productos" className="button mt-8">
              Ver la colección
            </Link>
          </div>
          <HeroImages images={settings.heroImages} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:py-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-4xl md:text-5xl">Destacados</h2>
          {products && products.length > 8 && (
            <Link href="/productos" className="shrink-0 font-semibold underline">
              Ver todos
            </Link>
          )}
        </div>
        {products === null && <CatalogUnavailable settings={settings} />}
        {products?.length === 0 && (
          <p className="bg-foam p-8 text-ink-soft">
            Estamos cargando la nueva colección. Volvé en unos días.
          </p>
        )}
        {products && products.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {products.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-[3fr_2fr] md:items-center md:gap-14">
        <Image
          src="/marina/WhatsApp Image 2025-12-13 at 12.00.50 AM (17).jpeg"
          alt="Una bikini negra en la mesa de trabajo, con piedras, pinzas e hilos dorados"
          width={960}
          height={1280}
          sizes="(min-width: 768px) 60vw, 100vw"
          className="aspect-[4/3] w-full object-cover"
        />
        <div>
          <h2 className="text-4xl md:text-5xl">Cada piedra se cose a mano</h2>
          <p className="mt-5 max-w-prose text-lg text-ink-soft">
            Caracoles, canutillos y cristales, puestos de a uno sobre la tela. Por eso no hay dos
            bikinis iguales.
          </p>
          <Link href="/sobre-nosotros" className="mt-6 inline-block font-semibold underline">
            Cómo trabajamos
          </Link>
        </div>
      </section>
    </>
  );
}

function HeroImages({ images }: { images: string[] }) {
  const [main, ...others] = images.slice(0, 3);
  if (!main) return null;

  return (
    <div className={`grid gap-3 ${others.length > 0 ? 'grid-cols-[2fr_1fr]' : ''}`}>
      <div className="relative aspect-[4/5]">
        <Image
          src={main}
          alt=""
          fill
          priority
          sizes="(min-width: 768px) 33vw, 66vw"
          className="object-cover"
        />
      </div>
      {others.length > 0 && (
        <div className="grid gap-3">
          {others.map((image) => (
            <div key={image} className="relative">
              <Image
                src={image}
                alt=""
                fill
                sizes="(min-width: 768px) 17vw, 33vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

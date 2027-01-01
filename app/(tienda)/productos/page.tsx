import type { Metadata } from 'next';
import Catalog from '@/components/tienda/Catalog';
import CatalogUnavailable from '@/components/tienda/CatalogUnavailable';
import { getActiveProducts, getSettingsOrDefaults } from '@/lib/store';

export const metadata: Metadata = { title: 'Colección' };

export default async function ProductsPage() {
  const settings = await getSettingsOrDefaults();
  const products = await getActiveProducts().catch((error) => {
    console.error('No se pudo leer el catálogo:', error);
    return null;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
      <h1 className="text-5xl md:text-7xl">Colección</h1>
      <div className="mt-8">
        {products ? <Catalog products={products} /> : <CatalogUnavailable settings={settings} />}
      </div>
    </div>
  );
}

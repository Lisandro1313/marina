import { CartProvider } from '@/components/tienda/CartProvider';
import Footer from '@/components/tienda/Footer';
import Header from '@/components/tienda/Header';
import { getSettingsOrDefaults } from '@/lib/store';

// Se genera en cada visita: los precios cambian desde el panel y la compilación
// no tiene que depender de la base.
export const dynamic = 'force-dynamic';

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettingsOrDefaults();

  return (
    <CartProvider>
      <Header bannerText={settings.bannerText} />
      <main>{children}</main>
      <Footer settings={settings} />
    </CartProvider>
  );
}

import Link from 'next/link';
import ProductList from '@/components/admin/ProductList';
import { requireAdminPage } from '@/lib/auth';
import { getAllProducts } from '@/lib/store';

export default async function AdminProductsPage() {
  await requireAdminPage();
  const products = await getAllProducts();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Productos</h1>
        <Link href="/admin/productos/nuevo" className="button">
          Cargar producto
        </Link>
      </div>
      {products.length === 0 ? (
        <p className="mt-8 bg-foam p-8">Todavía no hay productos. Cargá el primero.</p>
      ) : (
        <ProductList initialProducts={products} />
      )}
    </>
  );
}

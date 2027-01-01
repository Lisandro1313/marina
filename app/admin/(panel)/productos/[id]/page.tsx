import { notFound } from 'next/navigation';
import ProductForm from '@/components/admin/ProductForm';
import { requireAdminPage } from '@/lib/auth';
import { getProduct } from '@/lib/store';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const product = await getProduct((await params).id);
  if (!product) notFound();

  return (
    <>
      <h1 className="text-4xl">Editar {product.name}</h1>
      <ProductForm product={product} />
    </>
  );
}

import ProductForm from '@/components/admin/ProductForm';
import { requireAdminPage } from '@/lib/auth';

export default async function NewProductPage() {
  await requireAdminPage();

  return (
    <>
      <h1 className="text-4xl">Cargar producto</h1>
      <ProductForm />
    </>
  );
}

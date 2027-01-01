'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { sendJson } from '@/lib/api-client';
import { capitalize } from '@/lib/format';
import { CATEGORIES, SIZES, type Product } from '@/lib/types';
import FormField from './FormField';
import ImageField from './ImageField';

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [images, setImages] = useState(product?.images ?? []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const colors = String(form.get('colors')).split(',');
    const data = {
      name: form.get('name'),
      description: form.get('description'),
      price: Number(form.get('price')),
      category: form.get('category'),
      style: form.get('style'),
      pattern: form.get('pattern'),
      stitching: form.get('stitching'),
      colors: colors.map((color) => color.trim()).filter(Boolean),
      sizes: form.getAll('sizes'),
      active: form.get('active') === 'on',
      images,
    };
    // Si no lo tocó, no se manda: pudo bajar por un pedido con el formulario abierto.
    const stock = Number(form.get('stock'));
    const changes = stock === product?.stock ? data : { ...data, stock };

    setSaving(true);
    setError('');
    try {
      if (product) await sendJson('PUT', `/api/products/${product._id}`, changes);
      else await sendJson('POST', '/api/products', changes);
      router.push('/admin/productos');
      router.refresh();
    } catch (reason) {
      setError((reason as Error).message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 max-w-3xl space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Nombre" name="name" required defaultValue={product?.name} />
        <label>
          <span className="field-label">Categoría</span>
          <select name="category" defaultValue={product?.category} className="field">
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {capitalize(category)}
              </option>
            ))}
          </select>
        </label>
        <FormField
          label="Precio en pesos"
          name="price"
          type="number"
          min={1}
          step="0.01"
          required
          defaultValue={product?.price}
        />
        <FormField
          label="Stock"
          name="stock"
          type="number"
          min={0}
          defaultValue={product?.stock ?? 1}
          hint="Unidades en total, sumando talles. Baja con cada pedido; con 0 no se puede pedir."
        />
        <FormField label="Estilo" name="style" defaultValue={product?.style} />
        <FormField label="Estampado" name="pattern" defaultValue={product?.pattern} />
        <FormField label="Costuras" name="stitching" defaultValue={product?.stitching} />
        <FormField
          label="Colores"
          name="colors"
          defaultValue={product?.colors.join(', ')}
          hint="Separados por coma"
        />
      </div>

      <label className="block">
        <span className="field-label">Descripción</span>
        <textarea
          name="description"
          rows={4}
          required
          defaultValue={product?.description}
          className="field"
        />
      </label>

      <fieldset>
        <legend className="field-label">Talles</legend>
        <div className="flex gap-6">
          {SIZES.map((size) => (
            <label key={size} className="flex items-center gap-2 py-2">
              <input
                type="checkbox"
                name="sizes"
                value={size}
                defaultChecked={product ? product.sizes.includes(size) : true}
                className="h-5 w-5 accent-ink"
              />
              {size}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="field-label">Fotos</legend>
        <ImageField images={images} max={10} onChange={setImages} />
      </fieldset>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          name="active"
          defaultChecked={product?.active ?? true}
          className="h-5 w-5 accent-ink"
        />
        Mostrar en la tienda
      </label>

      {error && (
        <p role="alert" className="border-l-4 border-coral bg-foam p-4">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving} className="button">
          {saving ? 'Guardando...' : 'Guardar producto'}
        </button>
        <Link href="/admin/productos" className="button button-light">
          Cancelar
        </Link>
      </div>
    </form>
  );
}

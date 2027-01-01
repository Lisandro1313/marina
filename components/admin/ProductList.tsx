'use client';

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { FiMenu } from 'react-icons/fi';
import { sendJson } from '@/lib/api-client';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';

export default function ProductList({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [error, setError] = useState('');
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Muestra el cambio enseguida y lo deshace si el servidor lo rechaza.
  const applyChange = async (next: Product[], save: () => Promise<unknown>) => {
    setProducts(next);
    setError('');
    try {
      await save();
    } catch (reason) {
      setProducts(products);
      setError((reason as Error).message);
    }
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = products.findIndex((product) => product._id === active.id);
    const to = products.findIndex((product) => product._id === over.id);
    const next = arrayMove(products, from, to);
    const productIds = next.map((product) => product._id);
    applyChange(next, () => sendJson('POST', '/api/products/reorder', { productIds }));
  };

  const handleDelete = (target: Product) => {
    if (!confirm(`¿Borrar "${target.name}"? No se puede deshacer.`)) return;
    applyChange(
      products.filter((product) => product._id !== target._id),
      () => sendJson('DELETE', `/api/products/${target._id}`)
    );
  };

  return (
    <>
      <p className="mt-3 text-ink-soft">Arrastrá para cambiar el orden en que aparecen.</p>
      {error && (
        <p role="alert" className="mt-4 border-l-4 border-coral bg-foam p-4">
          {error}
        </p>
      )}
      <DndContext
        id="productos"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={products.map((product) => product._id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="mt-6 border-t border-line">
            {products.map((product) => (
              <ProductRow key={product._id} product={product} onDelete={handleDelete} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </>
  );
}

interface ProductRowProps {
  product: Product;
  onDelete: (product: Product) => void;
}

function ProductRow({ product, onDelete }: ProductRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: product._id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="flex items-center gap-3 border-b border-line bg-white py-3"
    >
      <button
        {...attributes}
        {...listeners}
        aria-label={`Mover ${product.name}`}
        className="flex h-11 w-9 touch-none items-center justify-center text-xl text-ink-soft"
      >
        <FiMenu aria-hidden />
      </button>
      <Image
        src={product.images[0]}
        alt=""
        width={64}
        height={80}
        className="h-20 w-16 shrink-0 object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{product.name}</p>
        <p className="text-ink-soft">
          {formatPrice(product.price)}
          {!product.active && ', oculto en la tienda'}
        </p>
        <div className="mt-1 flex gap-5 sm:hidden">
          <RowActions product={product} onDelete={onDelete} />
        </div>
      </div>
      <div className="hidden gap-5 sm:flex">
        <RowActions product={product} onDelete={onDelete} />
      </div>
    </li>
  );
}

function RowActions({ product, onDelete }: ProductRowProps) {
  return (
    <>
      <Link href={`/admin/productos/${product._id}`} className="py-2 font-semibold underline">
        Editar
      </Link>
      <button onClick={() => onDelete(product)} className="py-2 text-coral underline">
        Borrar
      </button>
    </>
  );
}

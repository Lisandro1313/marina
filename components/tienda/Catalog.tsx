'use client';

import { useState } from 'react';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useStoredState } from '@/hooks/useStoredState';
import { filterProducts, NO_FILTERS, type CatalogFilters, type SortOption } from '@/lib/catalog';
import { capitalize } from '@/lib/format';
import type { Product } from '@/lib/types';
import ProductCard from './ProductCard';

const uniqueValues = (values: (string | undefined)[]) =>
  [...new Set(values.filter((value): value is string => Boolean(value)))].sort();

export default function Catalog({ products }: { products: Product[] }) {
  const [filters, setFilters] = useState<CatalogFilters>(NO_FILTERS);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favorites, setFavorites] = useStoredState<string[]>('bikimar-favorites', []);

  const visible = filterProducts(products, {
    ...filters,
    onlyIds: onlyFavorites ? favorites : null,
  });
  const change = (values: Partial<CatalogFilters>) => setFilters({ ...filters, ...values });

  const toggleFavorite = (id: string) =>
    setFavorites((current) =>
      current.includes(id) ? current.filter((favorite) => favorite !== id) : [...current, id]
    );

  const clearFilters = () => {
    setFilters(NO_FILTERS);
    setOnlyFavorites(false);
  };

  if (products.length === 0) {
    return (
      <p className="bg-foam p-8 text-ink-soft">
        Estamos cargando la nueva colección. Volvé en unos días.
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]">
        <input
          type="search"
          aria-label="Buscar"
          placeholder="Buscar por nombre o estilo"
          value={filters.search}
          onChange={(event) => change({ search: event.target.value })}
          className="field col-span-2 lg:col-span-1"
        />
        <FilterSelect
          label="Categoría"
          emptyLabel="Categorías"
          options={uniqueValues(products.map((product) => product.category))}
          value={filters.category}
          onChange={(category) => change({ category })}
        />
        <FilterSelect
          label="Estilo"
          emptyLabel="Estilos"
          options={uniqueValues(products.map((product) => product.style))}
          value={filters.style}
          onChange={(style) => change({ style })}
        />
        <input
          type="number"
          min={0}
          aria-label="Precio máximo"
          placeholder="Precio máximo"
          value={filters.maxPrice ?? ''}
          onChange={(event) =>
            change({ maxPrice: event.target.value ? Number(event.target.value) : null })
          }
          className="field"
        />
        <select
          aria-label="Ordenar"
          value={filters.sort}
          onChange={(event) => change({ sort: event.target.value as SortOption })}
          className="field"
        >
          <option value="destacados">Destacados</option>
          <option value="nombre">Por nombre</option>
          <option value="menor-precio">Menor precio</option>
          <option value="mayor-precio">Mayor precio</option>
        </select>
        <button
          onClick={() => setOnlyFavorites(!onlyFavorites)}
          aria-pressed={onlyFavorites}
          className={`button col-span-2 lg:col-span-1 ${onlyFavorites ? '' : 'button-light'}`}
        >
          <FaHeart aria-hidden /> Favoritos ({favorites.length})
        </button>
      </div>

      <p className="my-6 text-ink-soft" role="status">
        {visible.length === 1 ? '1 producto' : `${visible.length} productos`}
      </p>

      {visible.length === 0 ? (
        <div className="bg-foam p-8">
          <p className="font-semibold">No hay productos con esos filtros.</p>
          <button onClick={clearFilters} className="mt-2 underline">
            Quitar los filtros
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {visible.map((product) => {
            const isFavorite = favorites.includes(product._id);
            return (
              <li key={product._id} className="relative">
                <ProductCard product={product} />
                <button
                  onClick={() => toggleFavorite(product._id)}
                  aria-pressed={isFavorite}
                  aria-label={`Guardar ${product.name} en favoritos`}
                  className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg text-coral"
                >
                  {isFavorite ? <FaHeart aria-hidden /> : <FaRegHeart aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

interface FilterSelectProps {
  label: string;
  emptyLabel: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}

function FilterSelect({ label, emptyLabel, options, value, onChange }: FilterSelectProps) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="field"
    >
      <option value="">{emptyLabel}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {capitalize(option)}
        </option>
      ))}
    </select>
  );
}

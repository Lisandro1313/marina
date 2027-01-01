import type { Product } from './types';

export type SortOption = 'destacados' | 'nombre' | 'menor-precio' | 'mayor-precio';

export interface CatalogFilters {
  search: string;
  category: string;
  style: string;
  maxPrice: number | null;
  onlyIds: string[] | null;
  sort: SortOption;
}

export const NO_FILTERS: CatalogFilters = {
  search: '',
  category: '',
  style: '',
  maxPrice: null,
  onlyIds: null,
  sort: 'destacados',
};

const withoutAccents = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const sorters: Record<SortOption, (a: Product, b: Product) => number> = {
  destacados: () => 0,
  nombre: (a, b) => a.name.localeCompare(b.name, 'es'),
  'menor-precio': (a, b) => a.price - b.price,
  'mayor-precio': (a, b) => b.price - a.price,
};

export function filterProducts(products: Product[], filters: CatalogFilters) {
  const search = withoutAccents(filters.search.trim());

  return products
    .filter((product) => {
      const searchable = withoutAccents(
        [product.name, product.description, product.style, product.category].join(' ')
      );
      return (
        searchable.includes(search) &&
        (!filters.category || product.category === filters.category) &&
        (!filters.style || product.style === filters.style) &&
        (filters.maxPrice === null || product.price <= filters.maxPrice) &&
        (filters.onlyIds === null || filters.onlyIds.includes(product._id))
      );
    })
    .sort(sorters[filters.sort]);
}

import type { BrandName, CategoryId, ProductQuery, SortKey } from '@/types';

// Filter state is plain data -> easy to compare, persist in the URL later, or send to a server unchanged.
export type PriceRange = 'any' | 'under-2000' | '2000-2999' | '3000-4000';

export interface Filters { category?: CategoryId; brand?: BrandName; sort: SortKey; price: PriceRange; minRating?: number }

export const DEFAULT_FILTERS: Filters = { sort: 'relevance', price: 'any' };

export const PRICE_OPTIONS: { value: PriceRange; label: string }[] = [
  { value: 'any', label: 'Any price' }, { value: 'under-2000', label: 'Under 2000DA' },
  { value: '2000-2999', label: '2000DA–2999DA' }, { value: '3000-4000', label: '3000DA–4000DA' },
];
export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'relevance', label: 'Relevance' }, { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' }, { value: 'rating', label: 'Top rated' },
];

const RANGES: Record<PriceRange, Pick<ProductQuery, 'minPrice' | 'maxPrice'>> = {
  any: {}, 'under-2000': { maxPrice: 1999 }, '2000-2999': { minPrice: 2000, maxPrice: 2999 },
  '3000-4000': { minPrice: 3000, maxPrice: 4000 },
};

export const filtersToQuery = (f: Filters, q: string): ProductQuery => ({
  q: q.trim() || undefined, category: f.category, brand: f.brand, sort: f.sort, minRating: f.minRating, ...RANGES[f.price],
});

export const countActiveFilters = (f: Filters) =>
  (f.category ? 1 : 0) + (f.brand ? 1 : 0) + (f.sort !== 'relevance' ? 1 : 0) + (f.price !== 'any' ? 1 : 0) + (f.minRating ? 1 : 0);

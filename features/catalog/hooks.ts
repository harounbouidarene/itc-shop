import { api } from '@/services';
import { useRequest } from '@/hooks/useRequest';
import type { ProductQuery } from '@/types';

// Thin, named wrappers = screens read like sentences and the fetching strategy has one home.
export const useCategories = () => useRequest(() => api.getCategories(), []);
export const useProduct = (id: string) => useRequest(() => api.getProduct(id), [id]);

/** `query` is serialised for the dependency list so a new-but-equal object doesn't trigger a refetch. */
export const useProducts = (query: ProductQuery) => useRequest(() => api.getProducts(query), [JSON.stringify(query)]);

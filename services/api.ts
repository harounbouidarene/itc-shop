import { http, resolveApiImage } from './http';
import { ApiError } from './errors';
import type {
  Address,
  Category,
  CategoryId,
  ColorOption,
  Order,
  OrderRequest,
  Product,
  ProductDetail,
  ProductQuery,
  Promo,
  Review,
  UserProfile,
} from '@/types';
import { CATEGORY_IDS } from '@/types';

const rethrow = (e: unknown): never => {
  throw e instanceof ApiError ? e : new ApiError(e instanceof Error ? e.message : 'Unknown error');
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeProduct(value: unknown): Product {
  if (!isRecord(value)) throw new ApiError('The products API returned an invalid product.');

  const raw = value;
  const rawId = raw.id ?? raw._id ?? raw.externalId;
  const id = rawId == null ? '' : String(rawId);
  if (!id) throw new ApiError('The products API returned a product without an id.');

  const rawTitle = raw.title ?? raw.name;
  const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';
  if (!title) throw new ApiError(`Product ${id} is missing its title.`);

  const category = raw.category;
  if (typeof category !== 'string' || !CATEGORY_IDS.includes(category as CategoryId)) {
    throw new ApiError(`Product ${id} has an unsupported category.`);
  }

  const price = Number(raw.price);
  if (!Number.isFinite(price)) throw new ApiError(`Product ${id} has an invalid price.`);

  const images = Array.isArray(raw.images)
    ? raw.images.filter((image): image is string => typeof image === 'string' && image.trim().length > 0).map(resolveApiImage)
    : [];
  if (images.length === 0) {
    const fallbackImage = [raw.thumbnail, raw.image].find(
      (image): image is string => typeof image === 'string' && image.trim().length > 0,
    );
    if (fallbackImage) images.push(resolveApiImage(fallbackImage));
  }

  const colors: ColorOption[] = Array.isArray(raw.colors)
    ? raw.colors.flatMap((color) => {
        if (!isRecord(color) || typeof color.name !== 'string' || typeof color.hex !== 'string') return [];
        return [{ name: color.name, hex: color.hex, ...(typeof color.image === 'string' ? { image: resolveApiImage(color.image) } : {}) }];
      })
    : [];
  const sizes = Array.isArray(raw.sizes)
    ? raw.sizes.filter((size): size is string => typeof size === 'string' && size.trim().length > 0)
    : [];
  const stock = Number(raw.stock ?? 0);
  if (!Number.isFinite(stock)) throw new ApiError(`Product ${id} has an invalid stock value.`);

  const compareAtPrice = raw.compareAtPrice == null ? undefined : Number(raw.compareAtPrice);
  if (compareAtPrice != null && !Number.isFinite(compareAtPrice)) {
    throw new ApiError(`Product ${id} has an invalid comparison price.`);
  }

  return {
    id,
    title,
    brand: typeof raw.brand === 'string' && raw.brand.trim() ? raw.brand : 'ITC Select',
    category: category as CategoryId,
    price,
    compareAtPrice,
    rating: Number.isFinite(Number(raw.rating)) ? Number(raw.rating) : 4.5,
    reviewCount: Number.isFinite(Number(raw.reviewCount)) ? Number(raw.reviewCount) : 0,
    images,
    colors,
    sizes: sizes.length > 0 ? sizes : ['One Size'],
    stock: Math.max(0, Math.floor(stock)),
    flashDealEndsAt: typeof raw.flashDealEndsAt === 'string' ? raw.flashDealEndsAt : undefined,
  };
}

export const api = {
  getCategories: () =>
    http
      .get<Category[]>('/categories')
      .then((categories) => categories.filter(({ id }) => CATEGORY_IDS.includes(id)))
      .catch(rethrow),

  getProducts: (query: ProductQuery = {}) =>
    http
      .get<unknown[]>('/products', { params: query })
      .then((items) => items.map(normalizeProduct))
      .catch(rethrow),

  getProduct: (id: string) =>
    http
      .get<unknown>(`/products/${encodeURIComponent(id)}`)
      .then((value) => {
        if (!isRecord(value)) throw new ApiError('The product API returned an invalid response.');
        const base = normalizeProduct(value);
        const reviews = Array.isArray(value.reviews)
          ? value.reviews
              .filter((review): review is Review =>
                isRecord(review)
                && typeof review.id === 'string'
                && typeof review.author === 'string'
                && Number.isInteger(review.rating)
                && typeof review.title === 'string'
                && typeof review.body === 'string'
                && typeof review.date === 'string')
              .sort((a, b) => b.date.localeCompare(a.date))
          : [];
        return {
          ...base,
          description: typeof value.description === 'string' ? value.description : '',
          reviews,
        } satisfies ProductDetail;
      })
      .catch(rethrow),

  validatePromo: (code: string, subtotal: number) =>
    http.post<Promo>('/promo/validate', { code, subtotal }).catch(rethrow),

  placeOrder: (order: OrderRequest) => http.post<Order>('/orders', order).catch(rethrow),
  getOrders: () => http.get<Order[]>('/orders').catch(rethrow),
  getAddresses: () => http.get<Address[]>('/addresses').catch(rethrow),
  getProfile: () => http.get<UserProfile>('/me').catch(rethrow),
};
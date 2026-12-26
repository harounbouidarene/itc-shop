import { ApiError } from '../errors';
import { ADDRESSES, CATEGORIES, PRODUCTS, PROFILE, getDetail } from './data';
import { DELIVERY_METHODS } from '@/utils/pricing';
import { formatPrice } from '@/utils/format';
import type { Order, OrderRequest, Product, ProductQuery, Promo } from '@/types';

// A tiny in-memory "backend". It exists so the template runs with zero setup AND so loading/error UI is real.
// Tweak LATENCY / FAIL_RATE to see skeletons and error states.
const LATENCY_MS = 450;
const FAIL_RATE = 0; // try 0.3 to see error boundaries/retry UI

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const orders: Order[] = [];

const PROMOS: Record<string, { promo: Promo; minSubtotal: number }> = {
  WELCOME10: { promo: { code: 'WELCOME10', kind: 'percent', value: 10, label: '10% off your order' }, minSubtotal: 0 },
  SAVE20: { promo: { code: 'SAVE20', kind: 'percent', value: 20, label: '20% off orders over 5000DA' }, minSubtotal: 5000 },
  FREESHIP: { promo: { code: 'FREESHIP', kind: 'shipping', value: 0, label: 'Free shipping' }, minSubtotal: 0 },
};

function listProducts(q: ProductQuery): Product[] {
  const term = q.q?.trim().toLowerCase();
  let out = PRODUCTS.filter(
    (p) =>
      (!term || `${p.title} ${p.brand} ${p.category}`.toLowerCase().includes(term)) &&
      (!q.category || p.category === q.category) &&
      (!q.brand || p.brand === q.brand) &&
      (q.minPrice === undefined || p.price >= q.minPrice) &&
      (q.maxPrice === undefined || p.price <= q.maxPrice) &&
      (q.minRating === undefined || p.rating >= q.minRating) &&
      (!q.flash || !!p.flashDealEndsAt),
  );
  if (q.sort === 'price-asc') out = [...out].sort((a, b) => a.price - b.price);
  if (q.sort === 'price-desc') out = [...out].sort((a, b) => b.price - a.price);
  if (q.sort === 'rating') out = [...out].sort((a, b) => b.rating - a.rating);
  return q.limit ? out.slice(0, q.limit) : out;
}

function dispatch(method: 'GET' | 'POST', path: string, params: any, body: any): unknown {
  if (method === 'GET' && path === '/categories') return CATEGORIES;
  if (method === 'GET' && path === '/products') return listProducts(params ?? {});
  if (method === 'GET' && path === '/addresses') return ADDRESSES;
  if (method === 'GET' && path === '/orders') return orders;
  if (method === 'GET' && path === '/me') return PROFILE;

  const detail = path.match(/^\/products\/(.+)$/);
  if (method === 'GET' && detail) {
    const index = PRODUCTS.findIndex((p) => p.id === detail[1]);
    if (index < 0) throw new ApiError('Product not found', 404);
    return getDetail(PRODUCTS[index], index);
  }

  if (method === 'POST' && path === '/promo/validate') {
    const entry = PROMOS[String(body.code).trim().toUpperCase()];
    if (!entry) throw new ApiError('That code isn’t valid', 422);
    if (body.subtotal < entry.minSubtotal) throw new ApiError(`Add ${formatPrice(entry.minSubtotal - body.subtotal)} more to use this code`, 422);
    return entry.promo;
  }

  if (method === 'POST' && path === '/orders') {
    const req = body as OrderRequest;
    const eta = DELIVERY_METHODS.find((m) => m.id === req.deliveryId)?.eta ?? '';
    const order: Order = {
      id: `ITC-${Math.floor(10000 + Math.random() * 89999)}`,
      createdAt: new Date().toISOString(), status: 'processing',
      itemCount: req.items.reduce((n, i) => n + i.qty, 0), total: req.totals.total, etaLabel: eta,
    };
    orders.unshift(order);
    return order;
  }

  if (method === 'POST' && path === '/wishlist') return undefined;
  throw new ApiError(`No mock route for ${method} ${path}`, 404);
}

export function mockRequest<T>(method: 'GET' | 'POST', path: string, params?: object, body?: unknown): Promise<T> {
  return wait(LATENCY_MS).then(() => {
    if (Math.random() < FAIL_RATE) throw new ApiError('Network request failed', 0);
    return dispatch(method, path, params, body) as T;
  });
}

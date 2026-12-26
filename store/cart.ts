import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isRecord, persistStorage, reportHydrationError } from './storage';
import type { CartItem, Product, Promo } from '@/types';

const MAX_PER_LINE = 10;

function isCartItem(value: unknown): value is CartItem {
  if (!isRecord(value)) return false;
  return typeof value.key === 'string'
    && typeof value.productId === 'string'
    && typeof value.title === 'string'
    && typeof value.brand === 'string'
    && typeof value.image === 'string'
    && typeof value.color === 'string'
    && typeof value.size === 'string'
    && typeof value.qty === 'number'
    && Number.isInteger(value.qty)
    && value.qty >= 1
    && typeof value.maxQty === 'number'
    && Number.isInteger(value.maxQty)
    && value.maxQty >= 1
    && typeof value.price === 'number'
    && Number.isFinite(value.price)
    && value.price >= 0;
}

function isPromo(value: unknown): value is Promo {
  return isRecord(value)
    && typeof value.code === 'string'
    && (value.kind === 'percent' || value.kind === 'shipping')
    && typeof value.value === 'number'
    && Number.isFinite(value.value)
    && typeof value.label === 'string';
}

interface CartState {
  items: CartItem[];
  promo: Promo | null;
  add: (product: Product, variant: { color: string; size: string; image?: string }, qty?: number) => boolean;
  setQty: (key: string, qty: number) => void;
  /** Returns the removed line so the caller can offer "Undo". */
  remove: (key: string) => CartItem | undefined;
  restore: (item: CartItem) => void;
  clear: () => void;
  applyPromo: (promo: Promo) => void;
  removePromo: () => void;
}

// Optimistic by nature: the cart is local-first. Every action updates the UI synchronously; a real backend
// would sync in the background (see wishlist for the rollback pattern). We store derived values (count, subtotal)
// as SELECTORS below instead of state, so they can never drift out of sync with `items`.
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      promo: null,

      add: (product, { color, size, image }, qty = 1) => {
        const productId = product.id.trim();
        const maxQty = Math.min(Math.max(0, Math.floor(product.stock)), MAX_PER_LINE);
        const requestedQty = Number.isFinite(qty) ? Math.max(1, Math.floor(qty)) : 1;
        if (!productId || maxQty < 1) return false;

        let added = false;
        set((s) => {
          const key = `${productId}|${color}|${size}`;
          const existing = s.items.find((i) => i.key === key);
          if (existing) {
            const nextQty = Math.min(maxQty, existing.qty + requestedQty);
            if (nextQty === existing.qty && existing.maxQty === maxQty) return s;
            added = nextQty > existing.qty;
            return {
              items: s.items.map((i) => i.key === key
                ? {
                    ...i,
                    title: product.title,
                    brand: product.brand,
                    image: image ?? product.images[0] ?? '',
                    price: product.price,
                    qty: nextQty,
                    maxQty,
                  }
                : i),
            };
          }

          added = true;
          const line: CartItem = {
            key,
            productId,
            title: product.title,
            brand: product.brand,
            image: image ?? product.images[0] ?? '',
            price: product.price,
            color,
            size,
            qty: Math.min(maxQty, requestedQty),
            maxQty,
          };
          return { items: [...s.items, line] };
        });
        return added;
      },

      setQty: (key, qty) =>
        set((s) => ({ items: s.items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(i.maxQty, qty)) } : i)) })),

      remove: (key) => {
        const removed = get().items.find((i) => i.key === key);
        set((s) => ({ items: s.items.filter((i) => i.key !== key) }));
        return removed;
      },

      restore: (item) => set((s) => (s.items.some((i) => i.key === item.key) ? s : { items: [...s.items, item] })),
      clear: () => set({ items: [], promo: null }),
      applyPromo: (promo) => set({ promo }),
      removePromo: () => set({ promo: null }),
    }),
    {
      name: 'itc-cart',
      storage: persistStorage,
      partialize: (s) => ({ items: s.items, promo: s.promo }),
      merge: (persistedState: unknown, currentState: CartState) => {
        if (!isRecord(persistedState)) return currentState;
        return {
          ...currentState,
          items: Array.isArray(persistedState.items) ? persistedState.items.filter(isCartItem) : currentState.items,
          promo: isPromo(persistedState.promo) ? persistedState.promo : null,
        };
      },
      onRehydrateStorage: reportHydrationError('itc-cart'),
    },
  ),
);

// Selectors return primitives => a component re-renders only when THAT number changes.
export const selectCartCount = (s: CartState) => s.items.reduce((n, i) => n + i.qty, 0);
export const selectSubtotal = (s: CartState) => s.items.reduce((n, i) => n + i.price * i.qty, 0);

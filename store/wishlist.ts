import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isRecord, persistStorage, reportHydrationError } from './storage';
import { CATEGORY_IDS, type Product } from '@/types';

function isProduct(value: unknown): value is Product {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.title === 'string'
    && typeof value.brand === 'string'
    && typeof value.category === 'string'
    && CATEGORY_IDS.includes(value.category as (typeof CATEGORY_IDS)[number])
    && typeof value.price === 'number'
    && Number.isFinite(value.price)
    && (value.compareAtPrice === undefined
      || (typeof value.compareAtPrice === 'number' && Number.isFinite(value.compareAtPrice)))
    && typeof value.rating === 'number'
    && Number.isFinite(value.rating)
    && typeof value.reviewCount === 'number'
    && Number.isFinite(value.reviewCount)
    && Array.isArray(value.images)
    && value.images.every((image) => typeof image === 'string')
    && Array.isArray(value.colors)
    && value.colors.every((color) => isRecord(color)
      && typeof color.name === 'string'
      && typeof color.hex === 'string'
      && (color.image === undefined || typeof color.image === 'string'))
    && Array.isArray(value.sizes)
    && value.sizes.every((size) => typeof size === 'string')
    && typeof value.stock === 'number'
    && Number.isFinite(value.stock)
    && (value.flashDealEndsAt === undefined || typeof value.flashDealEndsAt === 'string');
}

interface WishlistState {
  items: Product[];
  setSaved: (product: Product, saved: boolean) => void;
}

// We keep whole Product snapshots (not just ids) so the Wishlist tab renders instantly and offline.
// Trade-off: prices can go stale. A production app would store ids and re-fetch, or refresh snapshots on focus.
export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      items: [],
      setSaved: (product, saved) =>
        set((s) => {
          const has = s.items.some((p) => p.id === product.id);
          if (saved && !has) return { items: [product, ...s.items] };
          if (!saved && has) return { items: s.items.filter((p) => p.id !== product.id) };
          return s;
        }),
    }),
    {
      name: 'itc-wishlist',
      storage: persistStorage,
      merge: (persistedState: unknown, currentState: WishlistState) => {
        if (!isRecord(persistedState)) return currentState;
        return {
          ...currentState,
          items: Array.isArray(persistedState.items) ? persistedState.items.filter(isProduct) : currentState.items,
        };
      },
      onRehydrateStorage: reportHydrationError('itc-wishlist'),
    },
  ),
);

export const selectIsSaved = (id: string) => (s: WishlistState) => s.items.some((p) => p.id === id);

import { useCallback } from 'react';
import { useWishlistStore } from '@/store/wishlist';
import { haptic } from '@/utils/haptics';
import type { Product } from '@/types';

export function useWishlistToggle() {
  const setSaved = useWishlistStore((s) => s.setSaved);

  return useCallback(
    (product: Product, currentlySaved: boolean) => {
      setSaved(product, !currentlySaved);
      haptic.light();
    },
    [setSaved],
  );
}

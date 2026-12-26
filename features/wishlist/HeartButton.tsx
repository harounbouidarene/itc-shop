import { useEffect, useRef } from 'react';
import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import { Heart } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { selectIsSaved, useWishlistStore } from '@/store/wishlist';
import { useWishlistToggle } from './useWishlistToggle';
import type { Product } from '@/types';

export function HeartButton({ product, size = 20 }: { product: Product; size?: number }) {
  const { colors } = useTheme();
  const saved = useWishlistStore(selectIsSaved(product.id));
  const toggle = useWishlistToggle();
  const scale = useSharedValue(1);
  const first = useRef(true);

  // Pop whenever `saved` changes (but not on first render).
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    scale.value = withSequence(withSpring(1.35, { damping: 6, stiffness: 400 }), withSpring(1));
  }, [saved, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      hitSlop={8}
      onPress={() => toggle(product, saved)}
      className="h-9 w-9 items-center justify-center rounded-full bg-surface/90"
    >
      <Animated.View style={style}>
        <Heart size={size} color={saved ? colors.danger : colors.fg} fill={saved ? colors.danger : 'transparent'} />
      </Animated.View>
    </Pressable>
  );
}

import { useEffect, useRef } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { ShoppingBag } from 'lucide-react-native';
import { IconButton } from '@/components/ui';
import { useTheme } from '@/theme';
import { selectCartCount, useCartStore } from '@/store/cart';

/** Header cart icon with a live badge. Subscribes to ONE number, so it re-renders only when the count changes. */
export function CartButton({ floating }: { floating?: boolean }) {
  const router = useRouter();
  const { colors } = useTheme();
  const count = useCartStore(selectCartCount);
  const bump = useSharedValue(1);
  const previous = useRef(count);

  useEffect(() => {
    if (count > previous.current) bump.value = withSequence(withSpring(1.35, { damping: 6, stiffness: 420 }), withSpring(1));
    previous.current = count;
  }, [count, bump]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));

  return (
    <View>
      <IconButton floating={floating} label={`Cart, ${count} items`} onPress={() => router.push('/cart')}
        icon={<ShoppingBag size={22} color={colors.fg} />} />
      {count > 0 ? (
        <Animated.View style={style} pointerEvents="none" className="absolute -right-0.5 top-0 min-w-[18px] items-center rounded-full bg-accent px-1">
          <Text className="text-[11px] font-bold text-fg">{count}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

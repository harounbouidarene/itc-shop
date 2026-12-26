import { Pressable, Text } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Search } from 'lucide-react-native';
import { CartButton } from '@/features/cart/CartButton';
import { useTheme } from '@/theme';

export const GREETING_H = 64;
export const SEARCH_ROW_H = 64;

/**
 * Scroll-linked header. `scrollY` is a shared value written by the screen's scroll handler (UI thread).
 * Everything below derives from it with `interpolate`, so the header collapses with the finger — no setState, no JS bridge.
 *  - container height shrinks by GREETING_H
 *  - greeting fades/slides away
 *  - search row translates up and then STICKS (it never leaves the screen)
 */
export function CollapsibleSearchHeader({ scrollY }: { scrollY: SharedValue<number> }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();

  const greetingHeight = (y: number) => {
    'worklet';
    return interpolate(y, [0, GREETING_H], [GREETING_H, 0], Extrapolation.CLAMP);
  };

  const container = useAnimatedStyle(() => ({ height: insets.top + SEARCH_ROW_H + greetingHeight(scrollY.value) }));
  const greeting = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, GREETING_H * 0.6], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(scrollY.value, [0, GREETING_H], [0, -14], Extrapolation.CLAMP) }],
  }));
  const searchRow = useAnimatedStyle(() => ({ transform: [{ translateY: greetingHeight(scrollY.value) }] }));
  const hairline = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [GREETING_H * 0.5, GREETING_H], [0, 1], Extrapolation.CLAMP) }));

  return (
    <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, overflow: 'hidden' }, container]} className="bg-header">
      <Animated.View style={[{ position: 'absolute', top: insets.top, left: 16, right: 16, height: GREETING_H, justifyContent: 'center' }, greeting]}>
        <Text className="text-3xl font-bold text-fg">Discover</Text>
        <Text className="text-sm text-muted">Delivery available to all 58 wilayas</Text>
      </Animated.View>

      <Animated.View style={[{ position: 'absolute', top: insets.top, left: 16, right: 8, height: SEARCH_ROW_H, flexDirection: 'row', alignItems: 'center', gap: 8 }, searchRow]}>
        <Pressable
          accessibilityRole="search"
          onPress={() => router.navigate({ pathname: '/search', params: { focus: '1', t: String(Date.now()) } })}
          className="h-12 flex-1 flex-row items-center gap-2 rounded-xl border border-border bg-surface px-4"
        >
          <Search size={18} color={colors.muted} />
          <Text className="text-base text-muted">Search shoes, pants, caps</Text>
        </Pressable>
        <CartButton />
      </Animated.View>

      <Animated.View style={[{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1 }, hairline]} className="bg-border" />
    </Animated.View>
  );
}

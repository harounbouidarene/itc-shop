import { Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  FadeIn, FadeOut, LinearTransition, runOnJS, useAnimatedStyle, useSharedValue, withDecay, withSpring, withTiming,
} from 'react-native-reanimated';
import { Trash2 } from 'lucide-react-native';
import { QuantityStepper, SharedImage } from '@/components/ui';
import { useCartStore } from '@/store/cart';
import { toast } from '@/store/ui';
import { haptic } from '@/utils/haptics';
import { formatPrice } from '@/utils/format';
import type { CartItem } from '@/types';
import { useTheme } from '@/theme';

/**
 * Swipe-to-delete, built from primitives so the physics are readable:
 *  - Pan drags the row left (clamped, never right).
 *  - Past 40% of the width -> slide out and delete.
 *  - A fast flick uses `withDecay` (momentum): the row coasts, and when it STOPS we decide delete vs spring back.
 *  - Otherwise a spring returns it to 0, seeded with the finger's release velocity so it feels continuous.
 * activeOffsetX/failOffsetY make the gesture yield to vertical scrolling of the cart list.
 */
export function CartRow({ item }: { item: CartItem }) {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const restore = useCartStore((s) => s.restore);
  const x = useSharedValue(0);
  const threshold = width * 0.4;

  // Runs on the JS thread (touches the store + toast). Called from the worklet via runOnJS.
  const deleteLine = () => {
    const removed = remove(item.key);
    haptic.light();
    if (removed) toast.info(`Removed ${removed.title}`, { label: 'Undo', onPress: () => restore(removed) });
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-10, 10])
    .onUpdate((e) => { x.value = Math.min(0, e.translationX); })
    .onEnd((e) => {
      if (e.translationX < -threshold) {
        x.value = withTiming(-width, { duration: 180 }, (done) => { if (done) runOnJS(deleteLine)(); });
      } else if (Math.abs(e.velocityX) > 600) {
        x.value = withDecay({ velocity: e.velocityX, clamp: [-width, 0] }, () => {
          if (x.value < -threshold) runOnJS(deleteLine)();
          else x.value = withSpring(0, { damping: 20, stiffness: 220 });
        });
      } else {
        x.value = withSpring(0, { velocity: e.velocityX, damping: 20, stiffness: 220 });
      }
    });

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <Animated.View entering={FadeIn} exiting={FadeOut.duration(150)} layout={LinearTransition.springify()} className="mb-3 overflow-hidden rounded-2xl">
      <View className="absolute inset-0 items-end justify-center bg-danger pr-6">
        <Trash2 size={22} color={colors.fg} />
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View style={rowStyle} className="flex-row gap-3 border border-border bg-surface p-3">
          <SharedImage source={item.image} style={{ width: 84, height: 100, borderRadius: 12 }} />
          <View className="flex-1 justify-between">
            <View>
              <Text className="text-base font-semibold text-fg" numberOfLines={1}>{item.title}</Text>
              <Text className="text-sm text-muted">{item.color} · {item.size}</Text>
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-bold text-fg">{formatPrice(item.price * item.qty)}</Text>
              <QuantityStepper value={item.qty} max={item.maxQty} onChange={(n) => setQty(item.key, n)} />
            </View>
          </View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';
import { Button } from '@/components/ui';
import { useTheme } from '@/theme';
import { formatPrice } from '@/utils/format';
import type { Order } from '@/types';

export function ConfirmationView({ order, onDone }: { order: Order; onDone: () => void }) {
  const { colors } = useTheme();
  const ring = useSharedValue(0);
  const check = useSharedValue(0);

  useEffect(() => {
    ring.value = withSequence(withSpring(1.15, { damping: 6, stiffness: 180 }), withSpring(1));
    check.value = withDelay(220, withTiming(1, { duration: 300 }));
  }, [ring, check]);

  const ringStyle = useAnimatedStyle(() => ({ transform: [{ scale: ring.value }] }));
  const checkStyle = useAnimatedStyle(() => ({ opacity: check.value, transform: [{ scale: 0.6 + check.value * 0.4 }] }));

  return (
    <View className="flex-1 items-center justify-center px-8">
      <Animated.View style={ringStyle} className="mb-6 h-28 w-28 items-center justify-center rounded-full bg-success/15">
        <Animated.View style={checkStyle} className="h-16 w-16 items-center justify-center rounded-full bg-success">
          <Check size={34} color={colors['primary-fg']} strokeWidth={3} />
        </Animated.View>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(300).springify()} className="items-center">
        <Text className="mb-1 text-3xl font-bold text-fg">Order confirmed</Text>
        <View className="mb-4 w-full flex-row items-center gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-4">
          <Check size={20} color={colors.primary} />
          <Text className="flex-1 text-sm font-semibold text-fg">Your order has been registered successfully.</Text>
        </View>
        <Text className="mb-6 text-center text-base text-muted">We’ll contact you as soon as possible to confirm your order.</Text>
        <View className="mb-8 w-full rounded-2xl border border-border bg-surface p-4">
          <View className="flex-row justify-between py-1"><Text className="text-muted">Order number</Text><Text className="font-semibold text-fg">{order.id}</Text></View>
          <View className="flex-row justify-between py-1"><Text className="text-muted">Items</Text><Text className="font-semibold text-fg">{order.itemCount}</Text></View>
          <View className="flex-row justify-between py-1"><Text className="text-muted">Total</Text><Text className="font-semibold text-fg">{formatPrice(order.total)}</Text></View>
        </View>
        <Button title="Continue shopping" size="lg" onPress={onDone} className="w-full self-stretch px-10" />
      </Animated.View>
    </View>
  );
}

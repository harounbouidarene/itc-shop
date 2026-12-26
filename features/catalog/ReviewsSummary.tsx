import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { Rating } from './Rating';
import { formatDate } from '@/utils/format';
import type { ProductDetail } from '@/types';

function Bar({ stars, share, order }: { stars: number; share: number; order: number }) {
  const progress = useSharedValue(0);
  useEffect(() => { progress.value = withDelay(order * 70, withTiming(share, { duration: 600 })); }, [share, order, progress]);
  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  return (
    <View className="flex-row items-center gap-2">
      <Text className="w-3 text-xs text-muted">{stars}</Text>
      <View className="h-2 flex-1 overflow-hidden rounded-full bg-surface-alt">
        <Animated.View style={fill} className="h-full rounded-full bg-accent" />
      </View>
    </View>
  );
}

/** Distribution is computed from the reviews we have (a sample); the headline numbers come from the product itself. */
export function ReviewsSummary({ product }: { product: ProductDetail }) {
  const total = product.reviews.length || 1;
  const share = (stars: number) => product.reviews.filter((r) => r.rating === stars).length / total;

  return (
    <View>
      <Text className="mb-3 text-xl font-bold text-fg">Reviews</Text>
      <View className="mb-4 flex-row items-center gap-5">
        <View className="items-center">
          <Text className="text-5xl font-bold text-fg">{product.rating.toFixed(1)}</Text>
          <Text className="text-xs text-muted">{product.reviewCount.toLocaleString()} ratings</Text>
        </View>
        <View className="flex-1 gap-1.5">
          {[5, 4, 3, 2, 1].map((s, i) => <Bar key={s} stars={s} share={share(s)} order={i} />)}
        </View>
      </View>
      {product.reviews.slice(0, 2).map((r) => (
        <View key={r.id} className="mb-3 rounded-xl bg-surface-alt p-3">
          <View className="mb-1 flex-row items-center justify-between">
            <Rating value={r.rating} />
            <Text className="text-xs text-muted">{r.author} · {formatDate(r.date)}</Text>
          </View>
          <Text className="mb-0.5 text-sm font-semibold text-fg">{r.title}</Text>
          <Text className="text-sm text-muted">{r.body}</Text>
        </View>
      ))}
    </View>
  );
}

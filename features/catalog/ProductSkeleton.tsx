import { View } from 'react-native';
import { Skeleton } from '@/components/ui';

/** Skeleton mirrors the REAL card's dimensions, so content swaps in without layout jumps. */
export function ProductSkeleton({ layout = 'grid', width }: { layout?: 'grid' | 'list'; width?: number }) {
  if (layout === 'list') {
    return (
      <View className="mb-3 flex-row gap-3 rounded-2xl border border-border bg-surface p-3">
        <Skeleton width={112} height={136} radius={12} />
        <View className="flex-1 justify-center gap-2">
          <Skeleton width="40%" height={12} /><Skeleton height={16} /><Skeleton width="55%" height={12} /><Skeleton width="30%" height={16} />
        </View>
      </View>
    );
  }
  return (
    <View style={width ? { width } : { flex: 1 }} className="gap-2">
      <Skeleton height={width ? width * 1.25 : 200} radius={12} />
      <Skeleton width="40%" height={12} /><Skeleton height={16} /><Skeleton width="30%" height={16} />
    </View>
  );
}

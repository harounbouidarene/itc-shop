import { FlatList, Text, View } from 'react-native';
import { Timer } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { useCountdown } from '@/hooks/useCountdown';
import { ProductCard } from './ProductCard';
import { ProductSkeleton } from './ProductSkeleton';
import type { Product } from '@/types';

type Row = Product | number; // number = skeleton placeholder index

export function FlashDeals({ products, loading }: { products?: Product[]; loading: boolean }) {
  const { colors } = useTheme();
  // One shared clock: the deal that ends first drives the header timer.
  const soonest = products?.map((p) => p.flashDealEndsAt!).sort()[0];
  const remaining = useCountdown(soonest);

  return (
    <View>
      <View className="mb-3 flex-row items-center justify-between px-4">
        <Text className="text-xl font-bold text-fg">Flash deals</Text>
        {soonest ? (
          <View className="flex-row items-center gap-1.5 rounded-full bg-accent px-3 py-1">
            <Timer size={14} color={colors.fg} />
            <Text className="text-sm font-bold text-fg">{remaining}</Text>
          </View>
        ) : null}
      </View>
      <FlatList
        horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        data={(loading && !products ? [0, 1, 2] : products ?? []) as Row[]}
        keyExtractor={(item) => (typeof item === 'number' ? `s${item}` : item.id)}
        renderItem={({ item, index }) =>
          typeof item === 'number' ? <ProductSkeleton width={160} /> : <ProductCard product={item} scope="home-deals" width={160} index={index} />}
      />
    </View>
  );
}

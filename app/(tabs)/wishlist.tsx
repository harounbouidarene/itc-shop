import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/theme';
import { useWishlistStore } from '@/store/wishlist';
import { WishlistRow } from '@/features/wishlist/WishlistRow';

export default function WishlistScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const items = useWishlistStore((s) => s.items);

  return (
    <View style={{ paddingTop: insets.top }} className="flex-1 bg-bg">
      <View className="flex-row items-baseline justify-between px-4 pb-3 pt-2">
        <Text className="text-3xl font-bold text-fg">Wishlist</Text>
        {items.length ? <Text className="text-sm text-muted">{items.length} saved</Text> : null}
      </View>
      <FlatList
        data={items}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 }}
        renderItem={({ item }) => <WishlistRow product={item} />}
        ListEmptyComponent={
          <EmptyState icon={<Heart size={34} color={colors.muted} />} title="Nothing saved yet"
            message="Tap the heart on any product to keep it here for later." actionLabel="Browse products" onAction={() => router.navigate('/search')} />
        }
      />
    </View>
  );
}

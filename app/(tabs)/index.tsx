import { RefreshControl, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ErrorBoundary } from '@/components/ui';
import { useTheme } from '@/theme';
import { CollapsibleSearchHeader, GREETING_H, SEARCH_ROW_H } from '@/features/catalog/HomeHeader';
import { HeroCarousel } from '@/features/catalog/HeroCarousel';
import { CategoryPills } from '@/features/catalog/CategoryPills';
import { FlashDeals } from '@/features/catalog/FlashDeals';
import { ProductCard } from '@/features/catalog/ProductCard';
import { ProductSkeleton } from '@/features/catalog/ProductSkeleton';
import { useProducts } from '@/features/catalog/hooks';

/**
 * HOME = composition only. Data fetching is here (one place to refresh), presentation lives in features/catalog.
 * `scrollY` is a SHARED VALUE written by the scroll handler on the UI thread and read by the header worklets:
 * the collapsing header never touches the JS thread, so it stays smooth even while images load.
 */
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { scrollY.value = e.contentOffset.y; });

  const deals = useProducts({ flash: true });
  const popular = useProducts({ sort: 'rating', limit: 6 });
  const refreshing = (deals.loading || popular.loading) && !!deals.data && !!popular.data;
  const cardW = (width - 32 - 12) / 2;
  const headerH = insets.top + SEARCH_ROW_H + GREETING_H;

  return (
    <View className="flex-1 bg-bg">
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: headerH, paddingBottom: 32, gap: 24 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor={colors.primary} progressViewOffset={headerH}
            onRefresh={() => { deals.reload(); popular.reload(); }} />
        }
      >
        {/* Each section is wrapped: if one crashes, the rest of Home still works. */}
        <ErrorBoundary><HeroCarousel /></ErrorBoundary>

        <CategoryPills onSelect={(id) => router.navigate({ pathname: '/search', params: { category: id ?? 'all', t: String(Date.now()) } })} />

        <ErrorBoundary><FlashDeals products={deals.data} loading={deals.loading} /></ErrorBoundary>

        <View className="px-4">
          <Text className="mb-3 text-xl font-bold text-fg">Popular right now</Text>
          <View className="flex-row flex-wrap gap-3">
            {popular.loading && !popular.data
              ? [0, 1, 2, 3].map((n) => <ProductSkeleton key={n} width={cardW} />)
              : popular.data?.map((p, i) => <ProductCard key={p.id} product={p} scope="home-popular" width={cardW} index={i} />)}
          </View>
        </View>
      </Animated.ScrollView>

      <CollapsibleSearchHeader scrollY={scrollY} />
    </View>
  );
}

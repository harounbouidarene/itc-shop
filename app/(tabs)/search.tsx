import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View, useWindowDimensions, type TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { LayoutGrid, List, Search, SearchX, SlidersHorizontal, WifiOff, X } from 'lucide-react-native';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/theme';
import { useDebounce } from '@/hooks/useDebounce';
import { useUIStore } from '@/store/ui';
import { CategoryPills } from '@/features/catalog/CategoryPills';
import { FilterSheet } from '@/features/catalog/FilterSheet';
import { ProductCard } from '@/features/catalog/ProductCard';
import { ProductSkeleton } from '@/features/catalog/ProductSkeleton';
import { useProducts } from '@/features/catalog/hooks';
import { DEFAULT_FILTERS, countActiveFilters, filtersToQuery, type Filters } from '@/features/catalog/filters';
import type { CategoryId, Product } from '@/types';

type Row = Product | { skeleton: number };
const isSkeleton = (r: Row): r is { skeleton: number } => 'skeleton' in r;

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ category?: string; focus?: string; t?: string }>();
  const layout = useUIStore((s) => s.productLayout);
  const setLayout = useUIStore((s) => s.setProductLayout);

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sheetOpen, setSheetOpen] = useState(false);
  const inputRef = useRef<TextInputInstance>(null);

  // Filters stay local to this screen (useState) — nothing else needs them. Home talks to us only through route params.
  // `t` is a nonce so navigating twice with identical params still triggers this effect.
  useEffect(() => {
    if (params.category) setFilters((f) => ({ ...f, category: params.category === 'all' ? undefined : (params.category as CategoryId) }));
    if (params.focus) setTimeout(() => inputRef.current?.focus(), 60);
  }, [params.t, params.category, params.focus]);

  // DEBOUNCE: the UI updates on every keystroke (`query`), the network only after the user pauses (`debounced`).
  const debounced = useDebounce(query, 350);
  const { data, loading, error, reload } = useProducts(filtersToQuery(filters, debounced));
  const typing = query !== debounced;
  const showSkeleton = loading || typing;

  const active = countActiveFilters(filters);
  const cardW = (width - 32 - 12) / 2;
  const rows: Row[] = showSkeleton ? Array.from({ length: 6 }, (_, i) => ({ skeleton: i })) : data ?? [];

  return (
    <View style={{ paddingTop: insets.top }} className="flex-1 bg-bg">
      <View className="gap-3 bg-header pb-3">
        <Text className="px-4 pt-2 text-3xl font-bold text-fg">Search</Text>
        <View className="mx-4 h-12 flex-row items-center gap-2 rounded-xl border border-border bg-surface px-3">
          <Search size={18} color={colors.muted} />
          <TextInput
            ref={inputRef} value={query} onChangeText={setQuery} returnKeyType="search" autoCorrect={false}
            placeholder="Search shoes, pants, caps" placeholderTextColor={colors.muted}
            className="h-full flex-1 text-base text-fg"
          />
          {query ? (
            <Pressable accessibilityLabel="Clear search" hitSlop={10} onPress={() => setQuery('')}><X size={18} color={colors.muted} /></Pressable>
          ) : null}
        </View>
        <CategoryPills selected={filters.category} onSelect={(category) => setFilters((f) => ({ ...f, category }))} />
        <View className="flex-row items-center justify-between px-4">
          <Text className="text-sm text-muted">{showSkeleton ? 'Searching…' : `${data?.length ?? 0} results`}</Text>
          <View className="flex-row items-center gap-2">
            <Pressable accessibilityLabel={layout === 'grid' ? 'Switch to list view' : 'Switch to grid view'}
              onPress={() => setLayout(layout === 'grid' ? 'list' : 'grid')} className="h-10 w-10 items-center justify-center rounded-xl bg-surface-alt">
              {layout === 'grid' ? <List size={20} color={colors.fg} /> : <LayoutGrid size={20} color={colors.fg} />}
            </Pressable>
            <Pressable accessibilityLabel="Filter and sort" onPress={() => setSheetOpen(true)} className="h-10 flex-row items-center gap-2 rounded-xl bg-surface-alt px-3">
              <SlidersHorizontal size={18} color={colors.fg} />
              <Text className="text-sm font-semibold text-fg">Filters</Text>
              {active > 0 ? <View className="h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1"><Text className="text-xs font-bold text-primary-fg">{active}</Text></View> : null}
            </Pressable>
          </View>
        </View>
      </View>

      {error && !showSkeleton ? (
        <EmptyState icon={<WifiOff size={32} color={colors.muted} />} title="Can’t reach the shop" message={error.message} actionLabel="Try again" onAction={reload} />
      ) : (
        <FlatList
          // Changing numColumns on the fly isn't supported by FlatList; a new `key` remounts it cleanly.
          key={layout}
          data={rows}
          numColumns={layout === 'grid' ? 2 : 1}
          keyExtractor={(r) => (isSkeleton(r) ? `s${r.skeleton}` : r.id)}
          columnWrapperStyle={layout === 'grid' ? { gap: 12, paddingHorizontal: 16, marginBottom: 16 } : undefined}
          contentContainerStyle={{ paddingBottom: 24, paddingHorizontal: layout === 'list' ? 16 : 0 }}
          keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          ListEmptyComponent={<EmptyState icon={<SearchX size={32} color={colors.muted} />} title="No matches" message="Try a different word or clear some filters." actionLabel={active ? 'Clear filters' : undefined} onAction={() => setFilters(DEFAULT_FILTERS)} />}
          renderItem={({ item, index }) =>
            isSkeleton(item) ? <ProductSkeleton layout={layout} width={layout === 'grid' ? cardW : undefined} />
            : layout === 'grid' ? <ProductCard product={item} scope="search" width={cardW} index={index} />
            : <View className="mb-3"><ProductCard product={item} scope="search" layout="list" index={index} /></View>}
        />
      )}

      <FilterSheet visible={sheetOpen} value={filters} onClose={() => setSheetOpen(false)} onApply={setFilters} />
    </View>
  );
}

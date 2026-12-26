import { useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, WifiOff } from 'lucide-react-native';
import { Badge, Chip, EmptyState, ErrorBoundary, IconButton, QuantityStepper, SharedImage, Skeleton } from '@/components/ui';
import { useTheme } from '@/theme';
import { useCartStore } from '@/store/cart';
import { toast } from '@/store/ui';
import { CartButton } from '@/features/cart/CartButton';
import { AddToCartButton } from '@/features/cart/AddToCartButton';
import { HeartButton } from '@/features/wishlist/HeartButton';
import { ProductGallery } from '@/features/catalog/ProductGallery';
import { ReviewsSummary } from '@/features/catalog/ReviewsSummary';
import { Rating } from '@/features/catalog/Rating';
import { useProduct } from '@/features/catalog/hooks';
import { discountPercent, formatPrice } from '@/utils/format';

export default function ProductScreen() {
  const { id, scope = 'home', image } = useLocalSearchParams<{ id: string; scope?: string; image?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const heroH = Math.round(width * 1.15);
  const sharedTag = `${scope}-product-${id}`;

  const { data: product, loading, error, reload } = useProduct(id);
  const addToCart = useCartStore((s) => s.add);

  const [color, setColor] = useState<string>();
  const [size, setSize] = useState<string>();
  const [qty, setQty] = useState(1);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { scrollY.value = e.contentOffset.y; });

  // Stretchy hero: pulling down zooms the photo, scrolling up moves it at ~60% speed (parallax).
  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(scrollY.value, [-heroH, 0, heroH], [-heroH / 2, 0, heroH * 0.4]) },
      { scale: interpolate(scrollY.value, [-heroH, 0], [2, 1], { extrapolateRight: Extrapolation.CLAMP }) },
    ],
  }));
  const barBg = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [heroH * 0.5, heroH * 0.8], [0, 1], Extrapolation.CLAMP) }));

  const topBar = (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: insets.top, zIndex: 20 }}>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, barBg]} className="border-b border-border bg-header" />
      <View className="h-14 flex-row items-center justify-between px-2">
        <IconButton floating label="Go back" onPress={() => router.back()} icon={<ArrowLeft size={22} color={colors.fg} />} />
        <View className="flex-row items-center gap-1">
          {product ? <HeartButton product={product} /> : null}
          <CartButton floating />
        </View>
      </View>
    </View>
  );

  // ---- error ----
  if (error && !product) {
    return (
      <View className="flex-1 bg-bg" style={{ paddingTop: insets.top + 56 }}>
        {topBar}
        <EmptyState icon={<WifiOff size={32} color={colors.muted} />} title="Couldn’t load this product" message={error.message} actionLabel="Try again" onAction={reload} />
      </View>
    );
  }

  // ---- loading ----
  // The list card passed its first image URL, so we can paint the hero (with the SAME shared tag) before the network
  // answers. Without this the destination element wouldn't exist when the transition starts, and nothing would animate.
  if (loading && !product) {
    return (
      <View className="flex-1 bg-bg">
        {topBar}
        {image ? <SharedImage tag={sharedTag} source={image} style={{ width, height: heroH }} /> : <Skeleton height={heroH} radius={0} />}
        <View className="-mt-7 gap-3 rounded-t-3xl bg-bg px-4 pt-6">
          <Skeleton width="35%" height={14} /><Skeleton height={28} /><Skeleton width="50%" height={18} /><Skeleton height={48} radius={14} />
        </View>
      </View>
    );
  }
  if (!product) return null;

  const activeColor = color ?? product.colors[0]?.name ?? 'Default';
  const selectedColor = product.colors.find((option) => option.name === activeColor);
  const galleryImages = selectedColor?.image ? [selectedColor.image] : product.images;
  const activeSize = size ?? (product.sizes.length === 1 ? product.sizes[0] : undefined);
  const off = discountPercent(product.price, product.compareAtPrice);
  const availableStock = Math.max(0, Math.floor(product.stock));
  const maxQty = Math.max(1, Math.min(availableStock, 10));

  return (
    <View className="flex-1 bg-bg">
      {topBar}
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 + insets.bottom }}>
        <Animated.View style={heroStyle}>
          <ErrorBoundary><ProductGallery images={galleryImages} height={heroH} sharedTag={sharedTag} /></ErrorBoundary>
        </Animated.View>

        <View className="-mt-7 gap-5 rounded-t-3xl bg-bg px-4 pt-6">
          <View className="gap-1.5">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-medium text-muted">{product.brand}</Text>
              {product.stock <= 6 ? <Badge tone="danger" label={`Only ${product.stock} left`} /> : null}
            </View>
            <Text className="text-3xl font-bold text-fg">{product.title}</Text>
            <Rating value={product.rating} count={product.reviewCount} />
            <View className="mt-1 flex-row items-baseline gap-2">
              <Text className="text-2xl font-bold text-fg">{formatPrice(product.price)}</Text>
              {product.compareAtPrice ? <Text className="text-base text-muted line-through">{formatPrice(product.compareAtPrice)}</Text> : null}
              {off ? <Badge tone="accent" label={`Save ${off}%`} /> : null}
            </View>
          </View>

          <Text className="text-base leading-6 text-muted">{product.description}</Text>

          {product.colors.length > 1 ? (
            <View>
              <Text className="mb-2 text-base font-semibold text-fg">Colour: <Text className="font-normal text-muted">{activeColor}</Text></Text>
              <View className="flex-row gap-3">
                {product.colors.map((c) => (
                  <Pressable key={c.name} accessibilityRole="radio" accessibilityLabel={c.name} accessibilityState={{ selected: c.name === activeColor }} onPress={() => setColor(c.name)}
                    className={`h-11 w-11 items-center justify-center rounded-full border-2 ${c.name === activeColor ? 'border-primary' : 'border-transparent'}`}>
                    <View style={{ backgroundColor: c.hex }} className="h-8 w-8 rounded-full border border-border" />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          <View>
            <Text className="mb-2 text-base font-semibold text-fg">Size</Text>
            <View className="flex-row flex-wrap gap-2">
              {product.sizes.map((s) => <Chip key={s} label={s} selected={s === activeSize} onPress={() => setSize(s)} />)}
            </View>
          </View>

          <View className="flex-row items-center justify-between">
            <Text className="text-base font-semibold text-fg">Quantity</Text>
            {availableStock > 0
              ? <QuantityStepper value={Math.min(qty, maxQty)} max={maxQty} onChange={setQty} />
              : <Text className="text-sm font-semibold text-danger">Out of stock</Text>}
          </View>

          <ReviewsSummary product={product} />
        </View>
      </Animated.ScrollView>

      <View style={{ paddingBottom: insets.bottom + 12 }} className="absolute bottom-0 left-0 right-0 flex-row items-center gap-4 border-t border-border bg-surface px-4 pt-3">
        <View>
          <Text className="text-xs text-muted">Total</Text>
          <Text className="text-xl font-bold text-fg">{formatPrice(product.price * qty)}</Text>
        </View>
        <View className="flex-1">
          <AddToCartButton
            label="Add to cart"
            canAdd={!!activeSize && availableStock > 0}
            onBlocked={() => toast.info(
              !activeSize
                ? 'Choose a size to continue'
                : availableStock < 1
                  ? 'This product is out of stock'
                  : 'Maximum available quantity is already in your cart',
            )}
            onAdd={() => addToCart(product, { color: activeColor, size: activeSize!, image: selectedColor?.image ?? product.images[0] }, Math.min(qty, maxQty))}
          />
        </View>
      </View>
    </View>
  );
}

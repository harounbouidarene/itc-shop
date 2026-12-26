import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { ShoppingBag } from 'lucide-react-native';
import { Badge, Button, SharedImage } from '@/components/ui';
import { usePressScale } from '@/hooks/usePressScale';
import { HeartButton } from '@/features/wishlist/HeartButton';
import { useCartStore } from '@/store/cart';
import { toast } from '@/store/ui';
import { haptic } from '@/utils/haptics';
import { Rating } from './Rating';
import { discountPercent, formatPrice } from '@/utils/format';
import type { Product } from '@/types';

interface Props {
  product: Product;
  /** Unique per screen/section — becomes part of the shared-element tag (see SharedImage). */
  scope: string;
  layout?: 'grid' | 'list';
  width?: number;
  index?: number;
}

/**
 * `memo` matters here: lists contain dozens of cards and a parent re-render (typing in search, scrolling a header)
 * would otherwise re-render all of them. With stable props (product object identity, primitives) memo skips the work.
 */
function ProductCardBase({ product, scope, layout = 'grid', width, index = 0 }: Props) {
  const router = useRouter();
  const press = usePressScale();
  const addToCart = useCartStore((s) => s.add);
  const off = discountPercent(product.price, product.compareAtPrice);
  const tag = `${scope}-product-${product.id}`;
  const open = () => router.push({ pathname: '/product/[id]', params: { id: product.id, scope, image: product.images[0] } });
  const requiresSelection = product.sizes.length > 1 || product.colors.length > 1;
  const addOrChoose = () => {
    if (product.stock < 1) {
      toast.info('This product is out of stock');
      return;
    }
    if (requiresSelection) {
      open();
      return;
    }

    const added = addToCart(product, {
      color: product.colors[0]?.name ?? 'Default',
      size: product.sizes[0] ?? 'One Size',
      image: product.colors[0]?.image ?? product.images[0],
    });
    if (added) {
      haptic.success();
      toast.success(`${product.title} added to your cart`);
    } else {
      haptic.error();
      toast.info('Maximum available quantity is already in your cart');
    }
  };
  const isList = layout === 'list';

  const image = (
    <View style={isList ? { width: 112, height: 136 } : { width: '100%', aspectRatio: 4 / 5 }} className="overflow-hidden rounded-xl bg-surface-alt">
      <SharedImage tag={tag} source={product.images[0]} style={{ width: '100%', height: '100%' }} />
      {off ? <View className="absolute left-2 top-2"><Badge tone="accent" label={`−${off}%`} /></View> : null}
      <View className="absolute right-2 top-2"><HeartButton product={product} size={18} /></View>
    </View>
  );

  const info = (
    <View className={isList ? 'flex-1 justify-center' : 'pt-2'}>
      <Text className="text-xs text-muted">{product.brand}</Text>
      <Text className="mb-1 text-[15px] font-semibold text-fg" numberOfLines={isList ? 2 : 1}>{product.title}</Text>
      <Rating value={product.rating} count={product.reviewCount} />
      <View className="mt-1.5 flex-row items-baseline gap-2">
        <Text className="text-base font-bold text-fg">{formatPrice(product.price)}</Text>
        {product.compareAtPrice ? <Text className="text-xs text-muted line-through">{formatPrice(product.compareAtPrice)}</Text> : null}
      </View>
    </View>
  );

  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 45).springify().damping(18)} style={[press.style, width ? { width } : null]}>
      <Pressable accessibilityRole="button" accessibilityLabel={product.title} onPress={open} onPressIn={press.onPressIn} onPressOut={press.onPressOut}
        className={isList ? 'flex-row gap-3 rounded-2xl border border-border bg-surface p-3' : ''}>
        {image}
        {info}
      </Pressable>
      <Button
        size="sm"
        title={product.stock < 1 ? 'Out of stock' : requiresSelection ? (product.sizes.length > 1 ? 'Choose size' : 'Choose color') : 'Add to cart'}
        variant="secondary"
        icon={<ShoppingBag size={16} />}
        disabled={product.stock < 1}
        onPress={addOrChoose}
        className="mt-2"
      />
    </Animated.View>
  );
}

export const ProductCard = memo(ProductCardBase);

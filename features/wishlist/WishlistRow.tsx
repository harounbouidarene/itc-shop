import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { ShoppingBag, X } from 'lucide-react-native';
import { Button, Card, SharedImage } from '@/components/ui';
import { useTheme } from '@/theme';
import { useCartStore } from '@/store/cart';
import { useWishlistStore } from '@/store/wishlist';
import { toast } from '@/store/ui';
import { haptic } from '@/utils/haptics';
import { formatPrice } from '@/utils/format';
import type { Product } from '@/types';

export function WishlistRow({ product }: { product: Product }) {
  const router = useRouter();
  const { colors } = useTheme();
  const addToCart = useCartStore((s) => s.add);
  const setSaved = useWishlistStore((s) => s.setSaved);

  // "Quick move" can't ask for a variant, so it picks the first colour and (if there is exactly one) the only size.
  // Products with several sizes open the detail page instead — adding a wrong size is worse than one extra tap.
  const needsChoice = product.sizes.length > 1;

  const moveToCart = () => {
    if (needsChoice) {
      router.push({ pathname: '/product/[id]', params: { id: product.id, scope: 'wishlist', image: product.images[0] } });
      toast.info('Pick a size first');
      return;
    }
    const added = addToCart(product, { color: product.colors[0].name, size: product.sizes[0] });
    if (!added) {
      toast.info(product.stock < 1 ? 'This product is out of stock' : 'Maximum available quantity is already in your cart');
      return;
    }
    setSaved(product, false);
    haptic.success();
    toast.success(`${product.title} moved to your cart`);
  };

  return (
    // layout + exiting = rows glide up and fade when one is removed. Zero manual animation code.
    <Animated.View entering={FadeIn} exiting={FadeOut.duration(160)} layout={LinearTransition.springify()}>
      <Card className="mb-3 flex-row gap-3 p-3">
        <Pressable onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id, scope: 'wishlist', image: product.images[0] } })}>
          <SharedImage tag={`wishlist-product-${product.id}`} source={product.images[0]} style={{ width: 92, height: 112, borderRadius: 12 }} />
        </Pressable>
        <View className="flex-1 justify-between">
          <View>
            <View className="flex-row items-start justify-between">
              <Text className="flex-1 pr-2 text-base font-semibold text-fg" numberOfLines={2}>{product.title}</Text>
              <Pressable hitSlop={10} accessibilityLabel="Remove from wishlist" onPress={() => setSaved(product, false)}>
                <X size={18} color={colors.muted} />
              </Pressable>
            </View>
            <Text className="text-sm text-muted">{product.brand}</Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-bold text-fg">{formatPrice(product.price)}</Text>
            <Button size="sm" title={needsChoice ? 'Choose size' : 'Move to cart'} variant="secondary"
              icon={<ShoppingBag size={16} color={colors.fg} />} onPress={moveToCart} />
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}

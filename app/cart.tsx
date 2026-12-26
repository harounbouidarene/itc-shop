import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ShoppingBag, X } from 'lucide-react-native';
import { Button, EmptyState, IconButton } from '@/components/ui';
import { useTheme } from '@/theme';
import { selectCartCount, selectSubtotal, useCartStore } from '@/store/cart';
import { CartRow } from '@/features/cart/CartRow';
import { PromoInput } from '@/features/cart/PromoInput';
import { CartSummary } from '@/features/cart/CartSummary';
import { computeTotals } from '@/utils/pricing';
import { formatPrice } from '@/utils/format';

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const items = useCartStore((s) => s.items);
  const promo = useCartStore((s) => s.promo);
  const count = useCartStore(selectCartCount);
  const subtotal = useCartStore(selectSubtotal);

  // Totals are DERIVED on every render from items + promo. No separate "total" state to keep in sync.
  // Delivery depends on the wilaya selected in Checkout.
  const totals = computeTotals(subtotal, promo, 'desk');

  return (
    <View className="flex-1 bg-bg">
      <View className="flex-row items-center justify-between bg-header px-2 pb-2" style={{ paddingTop: Math.max(insets.top, 12) }}>
        <Text className="pl-3 text-2xl font-bold text-fg">Cart{count ? ` (${count})` : ''}</Text>
        <IconButton label="Close cart" onPress={() => router.back()} icon={<X size={24} color={colors.fg} />} />
      </View>

      {items.length === 0 ? (
        <EmptyState icon={<ShoppingBag size={34} color={colors.muted} />} title="Your cart is empty" message="Add something you love and it will show up here."
          actionLabel="Start shopping" onAction={() => router.navigate('/search')} />
      ) : (
        <>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 4, paddingBottom: 200 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text className="mb-2 text-sm text-muted">Swipe an item left to remove it.</Text>
            {items.map((item) => <CartRow key={item.key} item={item} />)}
            <View className="mt-3 gap-4">
              <PromoInput subtotal={subtotal} />
              <View className="rounded-2xl border border-border bg-surface p-4"><CartSummary totals={totals} shippingPending /></View>
            </View>
          </ScrollView>
          <View style={{ paddingBottom: Math.max(insets.bottom, 12) }} className="absolute bottom-0 left-0 right-0 border-t border-border bg-surface px-4 pt-3">
            <Button size="lg" title={`Checkout · ${formatPrice(totals.total)}`} onPress={() => router.push('/checkout')} />
          </View>
        </>
      )}
    </View>
  );
}

import { Text, View } from 'react-native';
import { formatPrice } from '@/utils/format';
import type { Totals } from '@/types';

const Row = ({ label, value, strong, tone }: { label: string; value: string; strong?: boolean; tone?: 'success' }) => (
  <View className="flex-row justify-between py-1">
    <Text className={strong ? 'text-lg font-bold text-fg' : 'text-base text-muted'}>{label}</Text>
    <Text className={strong ? 'text-lg font-bold text-fg' : `text-base font-medium ${tone === 'success' ? 'text-success' : 'text-fg'}`}>{value}</Text>
  </View>
);

/** Shared by Cart (shipping pending) and Checkout (wilaya-specific final total). */
export function CartSummary({ totals, shippingPending }: { totals: Totals; shippingPending?: boolean }) {
  return (
    <View>
      <Row label="Subtotal" value={formatPrice(totals.subtotal)} />
      {totals.discount > 0 ? <Row label="Discount" value={`−${formatPrice(totals.discount)}`} tone="success" /> : null}
      <Row
        label="Shipping"
        value={shippingPending ? 'Calculated at checkout' : totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}
        tone={!shippingPending && totals.shipping === 0 ? 'success' : undefined}
      />
      <View className="my-2 h-px bg-border" />
      <Row strong label="Total" value={formatPrice(totals.total)} />
    </View>
  );
}

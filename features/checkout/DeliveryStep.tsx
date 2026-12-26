import { Pressable, Text, View } from 'react-native';
import { Truck } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { formatPrice } from '@/utils/format';
import { DELIVERY_METHODS, shippingFor } from '@/utils/pricing';
import type { DeliveryId, Promo } from '@/types';

interface Props { value: DeliveryId; subtotal: number; promo: Promo | null; wilayaCode: string; onChange: (id: DeliveryId) => void }

export function DeliveryStep({ value, subtotal, promo, wilayaCode, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <View className="gap-3">
      {DELIVERY_METHODS.map((m) => {
        const price = shippingFor(m.id, subtotal, promo);
        const selected = m.id === value;
        return (
          <Pressable key={m.id} accessibilityRole="radio" accessibilityState={{ selected }} onPress={() => onChange(m.id)}
            className={`flex-row items-center gap-3 rounded-2xl border p-4 ${selected ? 'border-primary bg-primary/10' : 'border-border bg-surface'}`}>
            <Truck size={22} color={selected ? colors.primary : colors.muted} />
            <View className="flex-1">
              <Text className="text-base font-semibold text-fg">{m.label}</Text>
              <Text className="text-sm text-muted">{m.eta}</Text>
            </View>
            <Text className="text-base font-bold text-fg">{price === 0 ? 'Free' : formatPrice(price)}</Text>
          </Pressable>
        );
      })}
      {!wilayaCode ? <Text className="text-sm text-muted">Choose a wilaya in the previous step to see the delivery price.</Text> : null}
    </View>
  );
}

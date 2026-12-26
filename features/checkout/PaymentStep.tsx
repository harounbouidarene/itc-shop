import { Text, View } from 'react-native';
import { useWatch, type Control } from 'react-hook-form';
import { Segmented, FormField } from '@/components/ui';
import { CartSummary } from '@/features/cart/CartSummary';
import { CardStack } from './CardStack';
import type { CardBrand } from './cardOrder';
import { formatCardNumber, formatExpiry, type PaymentForm } from './schemas';
import type { Totals } from '@/types';

/**
 * `useWatch` subscribes to ONE field, so only this component re-renders when the payment method changes
 * (not the whole form on every keystroke) — that's react-hook-form's performance story.
 */
export function PaymentStep({ control, totals, onMethodChange, onBrandChange, method }: {
  control: Control<PaymentForm>; totals: Totals; method: PaymentForm['method'];
  onMethodChange: (m: PaymentForm['method']) => void; onBrandChange: (b: CardBrand) => void;
}) {
  const watched = useWatch({ control, name: 'method' }) ?? method;
  const brand = useWatch({ control, name: 'cardBrand' }) ?? 'edahabia';
  return (
    <View>
      <Text className="mb-2 text-base font-semibold text-fg">Payment method</Text>
      <View className="mb-5">
        <Segmented value={watched} onChange={onMethodChange} options={[{ value: 'card', label: 'Card' }, { value: 'cod', label: 'Pay on delivery' }]} />
      </View>
      {watched === 'card' ? (
        <>
          <Text className="mb-2 text-base font-semibold text-fg">Your cards</Text>
          {/* Mounting this section (entering the Payment step / switching back to Card) plays the drop-and-stack assembly. */}
          <CardStack value={brand} onChange={onBrandChange} />
          <FormField control={control} name="cardNumber" label="Card number" keyboardType="number-pad" format={formatCardNumber} autoComplete="cc-number" placeholder="1234 5678 9012 3456" />
          <View className="flex-row gap-3">
            <View className="flex-1"><FormField control={control} name="expiry" label="Expiry" keyboardType="number-pad" format={formatExpiry} placeholder="MM/YY" /></View>
            <View className="flex-1"><FormField control={control} name="cvc" label="Security code" keyboardType="number-pad" secureTextEntry maxLength={4} /></View>
          </View>
          <Text className="mb-4 text-xs text-muted">Demo only: no payment is processed and card details are never stored. In production use your provider’s hosted fields (Stripe, Adyen) so raw card data never touches your app.</Text>
        </>
      ) : null}
      <Text className="mb-2 mt-2 text-base font-semibold text-fg">Order summary</Text>
      <View className="rounded-2xl border border-border bg-surface p-4"><CartSummary totals={totals} /></View>
    </View>
  );
}

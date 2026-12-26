import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInLeft, FadeInRight, FadeOutLeft, FadeOutRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ShoppingBag } from 'lucide-react-native';
import { Button, EmptyState, IconButton } from '@/components/ui';
import { useTheme } from '@/theme';
import { api } from '@/services';
import { selectSubtotal, useCartStore } from '@/store/cart';
import { toast } from '@/store/ui';
import { haptic } from '@/utils/haptics';
import { computeTotals } from '@/utils/pricing';
import { formatPrice } from '@/utils/format';
import { StepIndicator } from '@/features/checkout/StepIndicator';
import { ShippingStep } from '@/features/checkout/ShippingStep';
import { DeliveryStep } from '@/features/checkout/DeliveryStep';
import { PaymentStep } from '@/features/checkout/PaymentStep';
import { ConfirmationView } from '@/features/checkout/ConfirmationView';
import { addressSchema, paymentSchema, type AddressForm, type PaymentForm } from '@/features/checkout/schemas';
import type { DeliveryId, Order } from '@/types';

const TITLES = ['Where should we send it?', 'How fast do you want it?', 'Review and pay'];

/**
 * One screen, three steps + a confirmation state. Why not three routes?
 *  - Back-stack stays simple (one "Checkout" entry) and an in-progress form can't be orphaned by a deep link.
 *  - All steps share one `delivery` + two form instances living in this component.
 * Each step validates ITS OWN form before advancing (react-hook-form + zod), so users see errors where they are.
 */
export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const items = useCartStore((s) => s.items);
  const promo = useCartStore((s) => s.promo);
  const subtotal = useCartStore(selectSubtotal);
  const clearCart = useCartStore((s) => s.clear);

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [delivery, setDelivery] = useState<DeliveryId>('desk');
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  const addressForm = useForm<AddressForm>({
    resolver: zodResolver(addressSchema), mode: 'onTouched',
    defaultValues: { fullName: '', phone: '', line1: '', city: '', wilayaCode: '', postalCode: '', country: 'Algeria' },
  });
  const paymentForm = useForm<PaymentForm>({
    resolver: zodResolver(paymentSchema), defaultValues: { method: 'card', cardBrand: 'edahabia', cardNumber: '', expiry: '', cvc: '' },
  });

  // Pre-fill from the saved default address (only if the user hasn't started typing).
  useEffect(() => {
    api.getAddresses()
      .then((list) => {
        const a = list.find((x) => x.isDefault);
        if (a && !addressForm.formState.isDirty) addressForm.reset({
          fullName: a.fullName, phone: a.phone, line1: a.line1, city: a.city,
          wilayaCode: a.wilayaCode ?? '', postalCode: a.postalCode, country: a.country,
        });
      })
      .catch(() => undefined); // pre-fill is a nicety; failing silently is the right call
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wilayaCode = useWatch({ control: addressForm.control, name: 'wilayaCode' }) ?? '';
  const totals = computeTotals(subtotal, promo, delivery, wilayaCode);
  const go = (next: number) => { setDirection(next > step ? 1 : -1); setStep(next); };

  const placeOrder = (payment: PaymentForm) => {
    setPlacing(true);
    api
      .placeOrder({ items, address: addressForm.getValues(), deliveryId: delivery, paymentMethod: payment.method, cardBrand: payment.method === 'card' ? payment.cardBrand : undefined, promoCode: promo?.code, totals })
      .then((created) => { clearCart(); setOrder(created); haptic.success(); })
      .catch((e: Error) => { haptic.error(); toast.error(e.message || 'Payment failed. You haven’t been charged.'); })
      .finally(() => setPlacing(false));
  };

  const next = () => {
    if (step === 0) void addressForm.handleSubmit(() => go(1))();
    else if (step === 1) go(2);
    else void paymentForm.handleSubmit(placeOrder)();
  };
  const back = () => (step > 0 ? go(step - 1) : router.back());

  // ---- confirmation state ----
  if (order) return <View style={{ paddingTop: insets.top, paddingBottom: insets.bottom }} className="flex-1 bg-bg"><ConfirmationView order={order} onDone={() => router.dismissAll()} /></View>;

  // ---- guard: direct link / refresh with an empty cart ----
  if (items.length === 0) {
    return (
      <View style={{ paddingTop: insets.top }} className="flex-1 bg-bg">
        <EmptyState icon={<ShoppingBag size={34} color={colors.muted} />} title="Nothing to check out" message="Your cart is empty." actionLabel="Go back" onAction={() => router.back()} />
      </View>
    );
  }

  const entering = direction === 1 ? FadeInRight.duration(240) : FadeInLeft.duration(240);
  const exiting = direction === 1 ? FadeOutLeft.duration(140) : FadeOutRight.duration(140);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, paddingTop: insets.top }} className="bg-bg">
      <View className="flex-row items-center px-2 pb-1">
        <IconButton label="Back" onPress={back} icon={<ArrowLeft size={22} color={colors.fg} />} />
        <Text className="ml-1 text-xl font-bold text-fg">Checkout</Text>
      </View>
      <StepIndicator step={step} />

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <Animated.View key={step} entering={entering} exiting={exiting}>
          <Text className="mb-4 text-2xl font-bold text-fg">{TITLES[step]}</Text>
          {step === 0 ? <ShippingStep control={addressForm.control} /> : null}
          {step === 1 ? <DeliveryStep value={delivery} subtotal={subtotal} promo={promo} wilayaCode={wilayaCode} onChange={setDelivery} /> : null}
          {step === 2 ? (
            <PaymentStep control={paymentForm.control} totals={totals} method={paymentForm.getValues('method')}
              onMethodChange={(m) => paymentForm.setValue('method', m, { shouldValidate: false })}
              onBrandChange={(b) => paymentForm.setValue('cardBrand', b, { shouldValidate: false })} />
          ) : null}
        </Animated.View>
      </ScrollView>

      <View style={{ paddingBottom: Math.max(insets.bottom, 12) }} className="border-t border-border bg-surface px-4 pt-3">
        <Button size="lg" loading={placing} title={step === 2 ? `Place order · ${formatPrice(totals.total)}` : 'Continue'} onPress={next} />
      </View>
    </KeyboardAvoidingView>
  );
}

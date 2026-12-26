import type { DeliveryId, DeliveryMethod, Promo, Totals } from '@/types';
import { getWilayaDeliveryPrice } from './wilayas';

// Pricing rules live in ONE pure module so Cart (estimate) and Checkout (final) can never disagree.
// Pure functions are also trivially unit-testable. In production the server recomputes totals — never trust the client.

export const DELIVERY_METHODS: DeliveryMethod[] = [
  { id: 'desk', label: 'Delivery to office', eta: '2–5 business days' },
  { id: 'home', label: 'Home delivery', eta: '2–5 business days' },
];

const round2 = (n: number) => Math.round(n * 100) / 100;

export function shippingFor(id: DeliveryId, subtotal: number, promo: Promo | null, wilayaCode?: string): number {
  if (subtotal === 0 || promo?.kind === 'shipping') return 0;
  if (!wilayaCode) return 0;
  return getWilayaDeliveryPrice(wilayaCode, id);
}

export function computeTotals(subtotal: number, promo: Promo | null, deliveryId: DeliveryId = 'desk', wilayaCode?: string): Totals {
  const discount = promo?.kind === 'percent' ? round2((subtotal * promo.value) / 100) : 0;
  const shipping = shippingFor(deliveryId, subtotal, promo, wilayaCode);
  return { subtotal: round2(subtotal), discount, shipping, total: round2(Math.max(0, subtotal - discount) + shipping) };
}

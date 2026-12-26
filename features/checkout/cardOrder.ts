export type CardBrand = 'edahabia' | 'visa' | 'redotpay';
export const CARD_BRANDS: CardBrand[] = ['edahabia', 'visa', 'redotpay'];

/** Stack layers, front to back. A card's z-index is derived from its slot, never stored separately. */
export const Z_BY_SLOT = [30, 20, 10] as const;

/** Move `id` to the front; everyone else keeps their relative order (so the old front card goes to slot 1). */
export function promote(order: CardBrand[], id: CardBrand): CardBrand[] {
  return [id, ...order.filter((c) => c !== id)];
}

/** A swipe on the FRONT card sends it to the back and brings the next card forward. */
export function cycleForward(order: CardBrand[]): CardBrand[] {
  return [...order.slice(1), order[0]];
}

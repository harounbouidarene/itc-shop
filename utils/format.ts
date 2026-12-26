export const CURRENCY = 'DA';

/** Intl.NumberFormat is patchy on some Android/Hermes builds, so a tiny formatter is more predictable. */
export const formatPrice = (n: number) => `${Math.round(n)}${CURRENCY}`;

export const discountPercent = (price: number, compareAt?: number) =>
  compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export const pad = (n: number) => String(n).padStart(2, '0');

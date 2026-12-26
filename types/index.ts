// All domain types live here so the UI, stores and services agree on one vocabulary.
// When you swap in a real backend, map the API payload to these types inside services/api.ts —
// screens never see raw server shapes.

export type ID = string;
export const CATEGORY_IDS = ['shoes', 'pants', 'tshirts', 'jackets', 'watches', 'caps'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export const BRAND_NAMES = ['Zara', 'Bershka', 'Nike', 'Adidas', 'Puma', 'Dior', 'Rolex', 'Pull&Bear'] as const;
export type BrandName = (typeof BRAND_NAMES)[number];

export interface Category { id: CategoryId; label: string; emoji: string }
export interface ColorOption { name: string; hex: string; image?: string }

export interface Product {
  id: ID;
  title: string;
  brand: string;
  category: CategoryId;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  images: string[];
  colors: ColorOption[];
  sizes: string[];
  stock: number;
  /** ISO date. Present only for flash deals. */
  flashDealEndsAt?: string;
}

export interface Review {
  id: ID; author: string; rating: 1 | 2 | 3 | 4 | 5; title: string; body: string; date: string;
}

/** Detail endpoints return more than list endpoints — a typical REST split that keeps lists light. */
export interface ProductDetail extends Product { description: string; reviews: Review[] }

export type SortKey = 'relevance' | 'price-asc' | 'price-desc' | 'rating';

export interface ProductQuery {
  q?: string; category?: CategoryId; brand?: BrandName; minPrice?: number; maxPrice?: number;
  minRating?: number; sort?: SortKey; flash?: boolean; limit?: number;
}

export interface CartItem {
  /** `${productId}|${color}|${size}` — same shoe in two sizes = two lines. */
  key: string;
  productId: ID; title: string; brand: string; image: string; price: number;
  color: string; size: string; qty: number; maxQty: number;
}

export interface Promo { code: string; kind: 'percent' | 'shipping'; value: number; label: string }

export type DeliveryId = 'desk' | 'home';
export interface DeliveryMethod { id: DeliveryId; label: string; eta: string }

export interface Totals { subtotal: number; discount: number; shipping: number; total: number }

export interface Address {
  id: ID; fullName: string; phone: string; line1: string; city: string; postalCode: string;
  country: string; wilayaCode?: string; isDefault?: boolean;
}
export type AddressInput = Omit<Address, 'id' | 'isDefault'>;

export type PaymentMethod = 'card' | 'cod';

export interface OrderRequest {
  items: CartItem[]; address: AddressInput; deliveryId: DeliveryId;
  paymentMethod: PaymentMethod; cardBrand?: 'edahabia' | 'visa' | 'redotpay'; promoCode?: string; totals: Totals;
}
export interface Order {
  id: ID; createdAt: string; status: 'processing' | 'shipped' | 'delivered';
  itemCount: number; total: number; etaLabel: string;
}

export interface UserProfile { id: ID; name: string; email: string; avatar: string; memberSince: string }

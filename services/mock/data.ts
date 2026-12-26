import type { Address, Category, ColorOption, Product, ProductDetail, Review, UserProfile } from '@/types';

export const CATEGORIES: Category[] = [
  { id: 'shoes', label: 'Shoes', emoji: '👟' },
  { id: 'pants', label: 'Pants', emoji: '👖' },
  { id: 'tshirts', label: 'T-shirts', emoji: '👕' },
  { id: 'jackets', label: 'Jackets', emoji: '🧥' },
  { id: 'watches', label: 'Watches', emoji: '⌚' },
  { id: 'caps', label: 'Caps', emoji: '🧢' },
];

const image = (path: string) => `/images/${path}`;
const option = (name: string, hex: string, path: string): ColorOption => ({ name, hex, image: image(path) });
const shoes = ['40', '41', '42', '43', '44'];
const clothing = ['S', 'M', 'L', 'XL'];
const oneSize = ['One Size'];

export const PRODUCTS: Product[] = [
  { id: 'nike-air-max-90', title: 'Air Max 90', brand: 'Nike', category: 'shoes', price: 3800, rating: 4.8, reviewCount: 124, images: [image('shoes/nike-air-max-white.jpeg'), image('shoes/nike-air-max-black.jpeg')], colors: [option('White', '#F4F4F4', 'shoes/nike-air-max-white.jpeg'), option('Black', '#171717', 'shoes/nike-air-max-black.jpeg')], sizes: shoes, stock: 18, flashDealEndsAt: new Date(Date.now() + 9 * 3_600_000).toISOString() },
  { id: 'puma-rs-x-red', title: 'RS-X Red', brand: 'Puma', category: 'shoes', price: 3500, rating: 4.6, reviewCount: 82, images: [image('shoes/puma-rs-x-red.jpeg')], colors: [option('Red', '#C91426', 'shoes/puma-rs-x-red.jpeg')], sizes: shoes, stock: 12 },
  { id: 'nike-pegasus-black', title: 'Pegasus Trail', brand: 'Nike', category: 'shoes', price: 4000, rating: 4.7, reviewCount: 96, images: [image('shoes/nike-pegasus-black.jpeg')], colors: [option('Black', '#171717', 'shoes/nike-pegasus-black.jpeg')], sizes: shoes, stock: 9 },
  { id: 'zara-cargo-pants-sand', title: 'Cargo Trousers', brand: 'Zara', category: 'pants', price: 2500, rating: 4.5, reviewCount: 63, images: [image('pants/zara-cargo-sand.jpeg')], colors: [option('Sand', '#CFC3A8', 'pants/zara-cargo-sand.jpeg')], sizes: clothing, stock: 16 },
  { id: 'zara-essential-tee', title: 'Essential Cotton T-shirt', brand: 'Zara', category: 'tshirts', price: 1800, rating: 4.4, reviewCount: 211, images: [image('tshirts/zara-essential-black.jpeg'), image('tshirts/zara-essential-red.jpeg'), image('tshirts/zara-essential-white.jpeg')], colors: [option('Black', '#181818', 'tshirts/zara-essential-black.jpeg'), option('Red', '#CE2932', 'tshirts/zara-essential-red.jpeg'), option('White', '#F3F3F3', 'tshirts/zara-essential-white.jpeg')], sizes: clothing, stock: 25 },
  { id: 'nike-club-tee-green', title: 'Club T-shirt', brand: 'Nike', category: 'tshirts', price: 2000, rating: 4.7, reviewCount: 104, images: [image('tshirts/nike-club-green.jpeg')], colors: [option('Green', '#164B38', 'tshirts/nike-club-green.jpeg')], sizes: clothing, stock: 19 },
  { id: 'pull-and-bear-collegiate-tee', title: 'Collegiate Graphic T-shirt', brand: 'Pull&Bear', category: 'tshirts', price: 1900, rating: 4.3, reviewCount: 77, images: [image('tshirts/pullbear-collegiate-navy.jpeg')], colors: [option('Navy', '#283747', 'tshirts/pullbear-collegiate-navy.jpeg')], sizes: clothing, stock: 15 },
  { id: 'puma-track-jacket', title: 'Track Jacket', brand: 'Puma', category: 'jackets', price: 3200, rating: 4.6, reviewCount: 68, images: [image('jackets/puma-track-black.jpeg'), image('jackets/puma-track-red.jpeg')], colors: [option('Black', '#1B1B1B', 'jackets/puma-track-black.jpeg'), option('Red', '#D92627', 'jackets/puma-track-red.jpeg')], sizes: clothing, stock: 11 },
  { id: 'zara-denim-jacket', title: 'Denim Jacket', brand: 'Zara', category: 'jackets', price: 3500, rating: 4.5, reviewCount: 49, images: [image('jackets/zara-denim-blue.jpeg')], colors: [option('Blue', '#58748D', 'jackets/zara-denim-blue.jpeg')], sizes: clothing, stock: 8 },
  { id: 'rolex-submariner-steel', title: 'Submariner Steel', brand: 'Rolex', category: 'watches', price: 4000, rating: 4.9, reviewCount: 22, images: [image('watches/rolex-submariner-steel.jpeg')], colors: [option('Steel', '#A6A6A6', 'watches/rolex-submariner-steel.jpeg')], sizes: oneSize, stock: 2 },
  { id: 'nike-club-cap-black', title: 'Club Cap', brand: 'Nike', category: 'caps', price: 1500, rating: 4.6, reviewCount: 91, images: [image('caps/nike-club-cap-black.jpeg')], colors: [option('Black', '#171717', 'caps/nike-club-cap-black.jpeg')], sizes: oneSize, stock: 20 },
];

const REVIEW_BANK: Omit<Review, 'id'>[] = [
  { author: 'Maya R.', rating: 5, title: 'Better than expected', body: 'Great build quality and it arrived two days early. Fits true to size.', date: '2026-10-21' },
  { author: 'Jon P.', rating: 4, title: 'Solid, minor nitpicks', body: 'Looks great in person. The finish scuffs a little faster than I hoped.', date: '2026-09-02' },
  { author: 'Amira K.', rating: 5, title: 'Daily driver now', body: 'I reach for this every day. Comfortable straight out of the box.', date: '2026-11-11' },
  { author: 'Luc B.', rating: 3, title: 'Fine for the price', body: 'Does the job. Colour is a shade darker than the photos.', date: '2026-08-14' },
  { author: 'Sara T.', rating: 5, title: 'Would buy again', body: 'Bought a second one as a gift. Packaging was lovely too.', date: '2026-12-01' },
];

export const getDetail = (p: Product, index: number): ProductDetail => ({
  ...p,
  description:
    `${p.title} by ${p.brand}. Designed for everyday wear with durable materials and a clean silhouette. ` +
    'Ships in recycled packaging. Free returns within 30 days.',
  reviews: REVIEW_BANK.map((r, n) => ({ ...r, id: `${p.id}-r${n}`, rating: ((((index + n) % 5) % 3) + 3) as Review['rating'] })),
});

export const ADDRESSES: Address[] = [
  { id: 'a1', fullName: 'ITC', phone: '+213 555 000 000', line1: '14 Rue Didouche Mourad', city: 'Algiers', postalCode: '16000', country: 'Algeria', wilayaCode: '16', isDefault: true },
  { id: 'a2', fullName: 'ITC', phone: '+213 555 000 000', line1: '12 Avenue Larbi Ben M’hidi', city: 'Oran', postalCode: '31000', country: 'Algeria', wilayaCode: '31' },
];

export const PROFILE: UserProfile = {
  id: 'itc', name: 'ITC', email: 'club@itc.dz',
  avatar: image('itc-logo.png'), memberSince: '2026-01-01',
};

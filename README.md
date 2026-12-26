# ITC Club — React Native (Expo) e-commerce

A small but complete mobile shop, written to be **read**. Seven screens, a typed Express/MongoDB backend, optimistic updates,
gesture-driven UI and a themeable design system. Every non-obvious decision has a comment explaining *why*.

| Screen | File | What to study |
|---|---|---|
| Home | `app/(tabs)/index.tsx` | Scroll-linked collapsing header, ITC hero banners, per-section error boundaries |
| Search | `app/(tabs)/search.tsx` | Debounced search, grid/list toggle, skeletons, filter bottom sheet |
| Wishlist | `app/(tabs)/wishlist.tsx` | Optimistic updates, layout animations, quick move-to-cart |
| Profile | `app/(tabs)/profile.tsx` | Theme switching, sheets instead of extra screens |
| Product | `app/product/[id].tsx` | Shared-element transition, stretchy hero, animated CTA |
| Cart | `app/cart.tsx` | Swipe-to-delete with spring + decay physics, promo codes, derived totals |
| Checkout | `app/checkout.tsx` | Multi-step flow, react-hook-form + zod, confirmation state |

## Setup

```bash
npm install
npm run seed                # requires MongoDB and server/.env
npm --prefix server start
npx expo start --lan --clear
npm run typecheck           # tsc --noEmit (strict)
```

Set `MONGODB_URI` in `server/.env`. Set `EXPO_PUBLIC_API_URL` in the project-root `.env` to
`http://<your-computer-lan-ip>:5000/api` so the phone and API can reach each other on the same network.
Node 20+ required.

## ITC Club assets

- Native and animated app logo: `assets/images/itc-logo.png`
- Discover carousel artwork: `assets/images/discover-banner-1.jpeg` through `discover-banner-3.jpeg`
- Product packshots: `server/public/images/<category>/`
- Profile logo: `server/public/images/itc-logo.png`
- Catalog/image-color mapping and seed data: `server/public/images/manifest.json`
- Missing image fallback: `server/public/images/placeholder.png`

The catalog uses only the seven supported categories and eight supported brands. Product photos are served by
Express at `/images/...`; the category and brand filters are exact matches.

## Expo Go vs. development build

| Feature | Expo Go | Dev client (`npx expo run:ios/android`) |
|---|---|---|
| Everything except shared-element transitions | ✅ | ✅ |
| Shared-element transition (product image) | ⚠️ not guaranteed | ✅ |

Shared-element transitions are **experimental** in Reanimated. They need the New Architecture and the
`ENABLE_SHARED_ELEMENT_TRANSITIONS` flag (already set under the `"reanimated"` key in `package.json`). Expo Go ships
its own fixed native build, so it may ignore the flag. When it's off nothing breaks: the tag is ignored and you get the
normal screen transition. Changing a static feature flag requires a **native rebuild** (`npx expo prebuild --clean`).

## Babel / Metro / NativeWind notes

- `babel.config.js` uses `jsxImportSource: "nativewind"` + `nativewind/babel`. Do **not** add the Reanimated/worklets
  Babel plugin manually: `babel-preset-expo` (SDK 54+) adds it, last, automatically. Adding it twice breaks the build.
- `metro.config.js` wraps the config with `withNativeWind` and points at `global.css`. `global.css` is imported once, in `app/_layout.tsx`.
- After editing `tailwind.config.js` or `theme/tokens.js`, restart with a cleared cache: `npx expo start -c`.
- Class names must be written in full (`bg-primary`), never assembled (`bg-${x}`), or Tailwind can't see them.
- Import alias `@/` maps to the repo root (`tsconfig.json` paths; Expo's Metro resolves it with no extra config).
- Typed routes are off (`app.json`) so `tsc` works before the dev server has generated route types. Turn on `experiments.typedRoutes` for autocompleted paths.

## API and catalog

The Expo app uses the Express/MongoDB API configured by `EXPO_PUBLIC_API_URL`. Seed the curated local catalog with
`npm run seed`; MongoDB records are upserted by SKU, and `/api/products` supports exact `category` and `brand`
filters. The splash animation and product images work without a third-party image service.

Catalog prices are between `1500DA` and `4000DA`. Checkout offers office delivery and home delivery with separate
prices for all 58 wilayas, defined in `utils/wilayas.ts`. Demo promo codes: `WELCOME10`, `SAVE20` (needs `5000DA`+),
`FREESHIP`.
To see error/loading states, edit `LATENCY_MS` / `FAIL_RATE` in `services/mock/server.ts`.

## Project structure

```
app/                  Expo Router routes (thin: compose features, own screen-level state)
components/ui/        Reusable primitives: Button, Card, Badge, BottomSheet, Skeleton, Toast, ErrorBoundary, ...
features/<domain>/    Domain UI + logic: cart, catalog, checkout, wishlist, profile
hooks/                Generic hooks (useRequest, useDebounce, useCountdown, usePressScale)
services/             http adapter, typed api, mock server
store/                Zustand stores: cart, wishlist, theme, ui
theme/                Design tokens + ThemeProvider
types/  utils/        Domain types; pure helpers (pricing, formatting, haptics)
docs/                 ARCHITECTURE.md
```

Dependency direction: `app → features → components/ui → theme/hooks/store → services/types/utils`.
`components/ui` never imports from `features`; features never import from `app`.

## Client-project checklist

- [ ] Rename: `app.json` (name, slug, scheme, bundle id/package), `package.json` name
- [ ] Brand colours in `theme/tokens.js`; fonts via `expo-font` + `fontFamily` in `tailwind.config.js`
- [ ] App icon, splash, adaptive icon in `app.json`
- [ ] Replace the profile avatar placeholder, extend the local product manifest, and configure `EXPO_PUBLIC_API_URL`
- [ ] Map API payloads to `types/` inside `services/api.ts`
- [ ] Auth: store tokens in `expo-secure-store` (never AsyncStorage), add an Axios request interceptor in `services/http.ts`
- [ ] Payments: replace the demo card form with your provider's hosted fields/SDK (Stripe, Adyen). Never handle raw card data
- [ ] Server recomputes totals, stock and promo validity; the client's `computeTotals` is only a preview
- [ ] Error reporting (Sentry) in `ErrorBoundary.componentDidCatch`
- [ ] Analytics events on add-to-cart / checkout steps
- [ ] Accessibility pass (labels exist on icon buttons; check dynamic type and contrast of your new palette)
- [ ] Localisation and currency (`utils/format.ts`)
- [ ] Remove "Reset demo data" in Profile
- [ ] EAS Build + store assets (`eas build`)

## Known limitations (deliberate, to keep the template readable)

- Orders and Addresses are read-only sheets, not screens (7-screen budget).
- No authentication, push notifications or real payment processing.
- `useRequest` has no cache; swap for TanStack Query when you need one.
- Wishlist stores product snapshots, so prices there can go stale.

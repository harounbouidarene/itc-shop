# Architecture guide

## 1. The mental model

```
 Screen (app/)                 composes features, owns screen-only state (useState / useForm)
    │
 Feature (features/<domain>/)  domain UI + logic, talks to stores and api
    │
 UI primitives (components/ui) look & motion, no business knowledge
    │
 theme / hooks / store         tokens, generic hooks, cross-screen state
    │
 services / types / utils      the outside world (HTTP), vocabulary, pure functions
```

**Where does state live?**

| Kind of state | Where | Example |
|---|---|---|
| Server data | `useRequest` → `api` | products, orders, profile |
| Needed on several screens / must persist | Zustand store | cart, wishlist, theme |
| Ephemeral global UI | `store/ui` | toasts, grid/list layout |
| One screen only | `useState` / `useForm` | search text, filters, checkout step |
| Derived values | **selectors / pure functions, never stored** | cart count, subtotal, totals |

Derived values are computed (`selectCartCount`, `computeTotals`) instead of stored, so they can't drift out of sync.

## 2. Ten-minute rebranding guide

1. **Colours (2 min)** – edit `theme/tokens.js`. Values are `"R G B"` triplets shared by light and dark schemes.
   Names are semantic (`primary`, `surface`, `fg`...), so components never change.
2. **Radii / spacing (1 min)** – `radii` in the same file feed Tailwind's `rounded-*` scale.
3. **Font (3 min)** – `npx expo install expo-font @expo-google-fonts/<family>`, load in `app/_layout.tsx` with `useFonts`
   (keep the splash visible until loaded), then add `fontFamily: { sans: ['YourFont_500Medium'] }` under `theme.extend` in
   `tailwind.config.js`. Native fonts are per-weight files, so map `font-medium`/`font-bold` to the right family names.
4. **Name & identifiers (2 min)** – `app.json`: `name`, `slug`, `scheme`, `ios.bundleIdentifier`, `android.package`.
5. **Copy & currency (1 min)** – home banners in `features/catalog/HeroCarousel.tsx`; currency in `utils/format.ts`;
   shipping rules/threshold in `utils/pricing.ts`.
6. **Icons** – lucide icons are imported per file; swap by editing the imports (e.g. a different tab icon in `app/(tabs)/_layout.tsx`).

Restart Metro with `npx expo start -c` after changing Tailwind/tokens.

### How theming works
`ThemeProvider` writes CSS variables (for example `--color-primary: 230 36 16`) on the root view. Tailwind colours are defined as
`rgb(var(--color-primary) / <alpha-value>)`. So `bg-primary` and `bg-primary/20` automatically follow light/dark.
Props that can't take `className` (icon `color`, `RefreshControl`, `interpolateColor`) read `useTheme().colors`.
React Native `<Modal>` creates a separate native window, so `BottomSheet` re-applies the variables inside it.

## 3. Backend swap guide

Screens call `api.*` only. `api` calls `http`, an adapter with `get`/`post`.

1. Set `EXPO_PUBLIC_API_URL` to the Express API root, such as `http://<your-computer-lan-ip>:5000/api`.
2. In `services/api.ts`, align URLs and **map payloads to our types in the `.then()` step**. Example: server returns
   `{ id, name, price_cents, images:[{url}] }`:
   ```ts
   getProducts: (q) => http.get<ServerProduct[]>('/products', { params: toServerQuery(q) })
       .then((list) => list.map(toProduct)).catch(rethrow),
   ```
3. Errors: the Axios adapter converts failures to `ApiError(message, status)`. Return `{ message }` bodies from your API for friendly text.
4. Auth: add `client.interceptors.request.use(...)` in `createAxiosAdapter` to attach a bearer token (from `expo-secure-store`),
   and a response interceptor for 401 → refresh/logout.
5. Orders/promos: `placeOrder` and `validatePromo` must be re-validated server-side. Never trust client totals.
6. **GraphQL:** write a second module that exports the same `api` object using your GraphQL client. Nothing above `api` changes,
   because every screen only receives typed Promises.
7. Delete `services/mock/` when done (or keep it for Storybook/tests).

### Optimistic updates (wishlist)
`useWishlistToggle`: update the store immediately → call the API → on failure roll back and show a toast. The cart is
local-first; add the same pattern when you sync it to a server.

## 4. Animation & gesture ownership

**Rule: anything that follows a finger or a scroll runs on the UI thread (worklets). React state is for things that change the tree.**

| Interaction | Owner | Where |
|---|---|---|
| Collapsing header | `scrollY` shared value → `interpolate` in `useAnimatedStyle` | `HomeHeader.tsx`, `app/(tabs)/index.tsx` |
| Carousel scroll + dots | scroll offset shared value | `HeroCarousel.tsx` |
| Stretchy product hero | scroll shared value | `app/product/[id].tsx` |
| Bottom sheet drag/dismiss | `Gesture.Pan` + spring/timing | `BottomSheet.tsx` |
| Swipe-to-delete | `Gesture.Pan` + `withDecay` / `withSpring` | `CartRow.tsx` |
| Button/card press | spring on scale | `Button.tsx`, `usePressScale.ts` |
| Skeleton shimmer | repeating `withTiming` on translateX | `Skeleton.tsx` |
| Mount/unmount/reorder | layout animations (`entering`/`exiting`/`layout`) | lists, toasts, steps |
| Shared element | `sharedTransitionTag` | `SharedImage.tsx` |
| Add-to-cart morph | `interpolateColor` on progress | `AddToCartButton.tsx` |

Worklet rules of thumb:
- Callbacks passed to `Gesture.*` and `useAnimated*` run on the UI thread. They can read/write shared values and call other worklets.
- To touch JS-thread things (Zustand, `router`, `setState`, `toast`) from a worklet, call through `runOnJS(fn)(args)` (see `CartRow`).
- Functions used inside worklets need the `'worklet'` directive (see `greetingHeight` in `HomeHeader.tsx`).
- Don't read `sharedValue.value` during render; it isn't reactive. Use `useAnimatedStyle`.
- Shared transition tags must be unique among mounted screens (tab screens stay mounted), hence `${scope}-product-${id}`.
  The detail screen paints the hero from the `image` route param while data loads so the destination exists when the transition starts.

## 5. Performance notes
- `ProductCard` is `memo`-ized; lists pass stable props. Selectors return primitives (`selectCartCount`) so badges re-render only when numbers change.
- `useWatch` (payment step) and `Controller` limit form re-renders to the field that changed.
- Debounce search (350 ms) and ignore stale responses (`cancelled` flag in `useRequest`).
- `expo-image` caches to memory + disk; blurhash placeholders avoid blank flashes.
- Skeletons mirror real card sizes → no layout shift.

## 6. Error handling layers
1. **Network errors** → rejected promise → `useRequest().error` → inline `EmptyState` with a retry action.
2. **Mutations** (add promo, place order) → `.catch` → inline message or `toast.error`.
3. **Render bugs in a section** → `components/ui/ErrorBoundary` around that section (Home sections, gallery).
4. **Render bugs anywhere else** → `export function ErrorBoundary` in `app/_layout.tsx` (Expo Router route boundary).

## 7. Testing ideas
`utils/pricing.ts` and `features/checkout/schemas.ts` are pure → unit-test first (jest-expo). Stores can be tested via
`useCartStore.getState()`. Mock `services/http` to test hooks.

## 8. Extending
- New screen: add `app/<route>.tsx`, register it in `app/_layout.tsx` if it needs special presentation.
- New domain: `features/<name>/` with its components, hooks and (if shared) a store in `store/`.
- Promote Orders/Addresses sheets to routes by moving `OrdersList` into `app/orders.tsx`.

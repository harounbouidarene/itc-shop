import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { vars } from 'nativewind';
import { dark, light, palette, spacing, type TokenName } from './tokens';
import { useThemeStore } from '@/store/theme';

export type Scheme = 'light' | 'dark';
export { palette, spacing };

const toRgb = (triplet: string) => `rgb(${triplet.split(' ').join(',')})`;

/**
 * Turns token triplets into NativeWind CSS variables (`--color-bg: 244 246 243`).
 * Applied once on the root <View> in ThemeProvider; every className below inherits them.
 */
export const cssVars = (scheme: Scheme) =>
  vars(Object.fromEntries(Object.entries(scheme === 'dark' ? dark : light).map(([k, v]) => [`--color-${k}`, v])));

/**
 * Resolves the active scheme (user choice > OS) and exposes raw colors.
 * WHY raw colors too? Some props can't take className: icon `color`, RefreshControl tint,
 * Reanimated `interpolateColor`. Use className everywhere else.
 */
export function useTheme() {
  const mode = useThemeStore((s) => s.mode);
  const system = useColorScheme();
  const scheme: Scheme = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;

  return useMemo(() => {
    const tokens = scheme === 'dark' ? dark : light;
    const colors = Object.fromEntries(
      Object.entries(tokens).map(([k, v]) => [k, toRgb(v)]),
    ) as Record<TokenName, string>;
    return { scheme, mode, isDark: scheme === 'dark', colors, varsStyle: cssVars(scheme) };
  }, [scheme, mode]);
}

import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { colorScheme } from 'nativewind';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from './index';

/**
 * Mounted ONCE at the root. Two jobs:
 *  1. Provide CSS variables for the active scheme (so `bg-surface` etc. resolve).
 *  2. Tell NativeWind the scheme so any `dark:` variants a client project adds also work.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { scheme, varsStyle } = useTheme();

  useEffect(() => {
    colorScheme.set(scheme);
  }, [scheme]);

  return (
    <View style={[{ flex: 1 }, varsStyle]} className="bg-bg font-sans">
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </View>
  );
}

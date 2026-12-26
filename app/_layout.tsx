import '../global.css';
import { Component, useState, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { palette, useTheme } from '@/theme';
import { ToastHost } from '@/components/ui';
import { AnimatedSplash } from '@/components/AnimatedSplash';

/**
 * Expo Router picks up this named export as the error screen for everything under this layout.
 * It catches RENDER errors (bugs) and runs outside <ThemeProvider>.
 */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return <ErrorScreen error={error} retry={retry} />;
}

function ErrorScreen({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 12, padding: 24, backgroundColor: palette.background }}>
      <Text style={{ color: palette.text, fontSize: 24, fontWeight: '700' }}>Something went wrong</Text>
      <Text selectable style={{ color: palette.muted, fontSize: 16 }}>{error.message}</Text>
      <ScrollView style={{ maxHeight: '45%' }}>
        <Text selectable style={{ color: palette.muted, fontSize: 12 }}>{error.stack ?? 'No stack trace available.'}</Text>
      </ScrollView>
      <Pressable onPress={retry} accessibilityRole="button" style={{ paddingVertical: 12 }}>
        <Text style={{ color: palette.primary, fontSize: 16, fontWeight: '600' }}>Try again</Text>
      </Pressable>
    </View>
  );
}

interface RootErrorBoundaryState {
  error: Error | null;
}

class RootErrorBoundary extends Component<{ children: ReactNode }, RootErrorBoundaryState> {
  state: RootErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): RootErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[RootErrorBoundary]', error, info.componentStack);
  }

  retry = () => this.setState({ error: null });

  render() {
    return this.state.error
      ? <ErrorScreen error={this.state.error} retry={this.retry} />
      : this.props.children;
  }
}

function Navigator() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="product/[id]" />
      {/* Cart slides up as a modal: it's a "task" you start from anywhere and dismiss back to where you were. */}
      <Stack.Screen name="cart" options={{ presentation: 'modal' }} />
      <Stack.Screen name="checkout" options={{ gestureEnabled: false }} />
    </Stack>
  );
}

// PROVIDER ORDER MATTERS (outermost -> innermost):
//  GestureHandlerRootView : every gesture (swipe, sheet drag) needs this ancestor
//  SafeAreaProvider       : insets for headers / bottom bars
//  ThemeProvider          : CSS variables + status bar
//  Navigator + ToastHost  : toasts render above all screens
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const [splashDone, setSplashDone] = useState(false);
  if (fontError) throw fontError;

  return (
    <RootErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <ThemeProvider>
            <Navigator />
            <ToastHost />
            {!splashDone ? <AnimatedSplash active={fontsLoaded} onDone={() => setSplashDone(true)} /> : null}
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </RootErrorBoundary>
  );
}

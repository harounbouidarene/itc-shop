import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { Button } from './Button';

interface Props { children: ReactNode; fallback?: (reset: () => void) => ReactNode }
interface State { error: Error | null }

/**
 * WHY a class? React only supports error boundaries as classes (getDerivedStateFromError).
 * Wrap risky subtrees (a gallery, a third-party chart) so one crash shows a small fallback instead of a white screen.
 * Network errors do NOT land here — those are plain rejected promises handled by `useRequest`.
 * Expo Router also supports a per-route `export function ErrorBoundary` (see app/_layout.tsx) for whole-screen crashes.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Production: send to Sentry/Bugsnag here.
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;
    if (this.props.fallback) return this.props.fallback(this.reset);
    return (
      <View className="items-center gap-3 p-6">
        <Text className="text-base font-semibold text-fg">This section couldn’t load</Text>
        <Text className="text-center text-sm text-muted">{this.state.error.message}</Text>
        <Button title="Try again" size="sm" onPress={this.reset} />
      </View>
    );
  }
}

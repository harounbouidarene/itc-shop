import { useEffect } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/theme';

interface Props { width?: DimensionValue; height?: number; radius?: number; className?: string }

/**
 * Shimmer = a translucent gradient sliding across a grey block.
 * The whole animation is a Reanimated shared value driving `translateX` on the UI thread (no JS-thread work per frame),
 * so 20 skeletons on screen cost almost nothing.
 */
export function Skeleton({ width = '100%', height = 16, radius = 10, className = '' }: Props) {
  const { isDark } = useTheme();
  const containerWidth = useSharedValue(0);
  const progress = useSharedValue(-1);

  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.ease) }), -1, false);
  }, [progress]);

  const sweep = useAnimatedStyle(() => ({ transform: [{ translateX: progress.value * containerWidth.value }] }));
  const highlight = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.75)';

  return (
    <View
      accessibilityLabel="Loading"
      onLayout={(e) => { containerWidth.value = e.nativeEvent.layout.width; }}
      style={{ width, height, borderRadius: radius, overflow: 'hidden' }}
      className={`bg-surface-alt ${className}`}
    >
      <Animated.View style={[StyleSheet.absoluteFill, sweep]}>
        <LinearGradient colors={['transparent', highlight, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
      </Animated.View>
    </View>
  );
}

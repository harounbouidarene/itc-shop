import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

/** Spring "squish" for pressable cards. Returns the animated style + handlers to spread onto <Pressable>. */
export function usePressScale(to = 0.97) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return {
    style,
    onPressIn: () => { scale.value = withSpring(to, { damping: 15, stiffness: 300 }); },
    onPressOut: () => { scale.value = withSpring(1, { damping: 12, stiffness: 260 }); },
  };
}

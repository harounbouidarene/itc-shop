import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';

interface Props { visible: boolean; onClose: () => void; title?: string; children: ReactNode }

/**
 * Hand-rolled sheet (no extra dependency) so you can read how it works:
 *  - `translateY` is a shared value: 0 = open, `height` = off-screen.
 *  - The pan gesture's callbacks are WORKLETS — they run on the UI thread, so dragging stays at 60/120fps.
 *    Calling plain JS (onClose, setState) from a worklet needs `runOnJS`.
 *  - RN <Modal> renders in a separate native window: Android needs its own GestureHandlerRootView, and CSS variables
 *    (theme) don't cross into it automatically, so we re-apply `varsStyle` here.
 */
export function BottomSheet({ visible, onClose, title, children }: Props) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { varsStyle } = useTheme();
  const [mounted, setMounted] = useState(visible);
  const translateY = useSharedValue(height);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      translateY.value = withSpring(0, { damping: 22, stiffness: 220 });
    } else {
      translateY.value = withTiming(height, { duration: 220 }, (finished) => {
        if (finished) runOnJS(setMounted)(false); // unmount only AFTER the slide-out finishes
      });
    }
  }, [visible, height, translateY]);

  const pan = Gesture.Pan()
    .onUpdate((e) => { translateY.value = Math.max(0, e.translationY); })
    .onEnd((e) => {
      if (e.translationY > 110 || e.velocityY > 900) {
        translateY.value = withTiming(height, { duration: 200 }, () => runOnJS(onClose)());
      } else {
        translateY.value = withSpring(0, { velocity: e.velocityY, damping: 22, stiffness: 220 });
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateY.value, [0, height * 0.6], [1, 0], Extrapolation.CLAMP),
  }));

  if (!mounted) return null;

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <GestureHandlerRootView style={[{ flex: 1 }, varsStyle]}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.45)' }, backdropStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close sheet" />
        </Animated.View>

        <View className="flex-1 justify-end" pointerEvents="box-none">
          <Animated.View
            style={[sheetStyle, { paddingBottom: insets.bottom + 16, maxHeight: height * 0.88 }]}
            className="rounded-t-[28px] bg-surface px-5 pt-3"
          >
            <GestureDetector gesture={pan}>
              <View className="items-center pb-3">
                <View className="mb-3 h-1.5 w-10 rounded-full bg-border" />
                {title ? <Text className="self-start text-xl font-bold text-fg">{title}</Text> : null}
              </View>
            </GestureDetector>
            {children}
          </Animated.View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

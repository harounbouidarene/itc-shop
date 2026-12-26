import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import Animated, {
  FadeIn, FadeOut, interpolateColor, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';
import { Check, ShoppingBag } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { haptic } from '@/utils/haptics';

type Phase = 'idle' | 'adding' | 'added';
interface Props { label: string; canAdd: boolean; onAdd: () => boolean; onBlocked: () => void }

/**
 * idle -> adding (spinner) -> added (check, colour morphs to success) -> idle.
 * `progress` (0..1) drives the colour via interpolateColor on the UI thread; `shake` signals "you must choose a size".
 */
export function AddToCartButton({ label, canAdd, onAdd, onBlocked }: Props) {
  const { colors } = useTheme();
  const [phase, setPhase] = useState<Phase>('idle');
  const progress = useSharedValue(0);
  const scale = useSharedValue(1);
  const shake = useSharedValue(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [colors.primary, colors.success]),
    transform: [{ scale: scale.value }, { translateX: shake.value }],
  }));

  const press = () => {
    if (phase !== 'idle') return;
    if (!canAdd) {
      haptic.error();
      shake.value = withSequence(withTiming(-10, { duration: 50 }), withTiming(10, { duration: 80 }), withTiming(-6, { duration: 70 }), withTiming(0, { duration: 50 }));
      onBlocked();
      return;
    }
    setPhase('adding');
    // The cart write is synchronous; the short delay exists so the user SEES the confirmation sequence.
    timers.current.push(setTimeout(() => {
      if (!onAdd()) {
        setPhase('idle');
        haptic.error();
        onBlocked();
        return;
      }
      haptic.success();
      setPhase('added');
      progress.value = withTiming(1, { duration: 220 });
      scale.value = withSequence(withSpring(1.05, { damping: 8, stiffness: 400 }), withSpring(1));
      timers.current.push(setTimeout(() => { setPhase('idle'); progress.value = withTiming(0, { duration: 250 }); }, 1500));
    }, 450));
  };

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={press}>
      <Animated.View style={style} className="h-14 flex-row items-center justify-center gap-2 rounded-xl">
        {phase === 'adding' ? <Animated.View entering={FadeIn} exiting={FadeOut}><ActivityIndicator color={colors['primary-fg']} /></Animated.View> : null}
        {phase === 'added' ? (
          <Animated.View entering={FadeIn} exiting={FadeOut} className="flex-row items-center gap-2">
            <Check size={20} color={colors['primary-fg']} /><Text className="text-base font-bold text-primary-fg">Added to cart</Text>
          </Animated.View>
        ) : null}
        {phase === 'idle' ? (
          <Animated.View entering={FadeIn} exiting={FadeOut} className="flex-row items-center gap-2">
            <ShoppingBag size={20} color={colors['primary-fg']} /><Text className="text-base font-bold text-primary-fg">{label}</Text>
          </Animated.View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

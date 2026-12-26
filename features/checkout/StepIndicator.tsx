import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const STEPS = ['Shipping', 'Delivery', 'Payment'];

export function StepIndicator({ step }: { step: number }) {
  const progress = useSharedValue(0);
  useEffect(() => { progress.value = withSpring(step / (STEPS.length - 1), { damping: 20, stiffness: 160 }); }, [step, progress]);
  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View className="px-4 pb-3">
      <View className="mb-2 h-1.5 overflow-hidden rounded-full bg-surface-alt"><Animated.View style={fill} className="h-full rounded-full bg-primary" /></View>
      <View className="flex-row justify-between">
        {STEPS.map((label, i) => (
          <Text key={label} className={`text-sm ${i === step ? 'font-bold text-fg' : i < step ? 'font-medium text-primary' : 'text-muted'}`}>{label}</Text>
        ))}
      </View>
    </View>
  );
}

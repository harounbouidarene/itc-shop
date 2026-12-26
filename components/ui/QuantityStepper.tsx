import { Pressable, Text, View } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { haptic } from '@/utils/haptics';

interface Props { value: number; min?: number; max: number; onChange: (n: number) => void }

export function QuantityStepper({ value, min = 1, max, onChange }: Props) {
  const { colors } = useTheme();
  const step = (delta: number) => { haptic.light(); onChange(Math.max(min, Math.min(max, value + delta))); };
  const btn = 'h-9 w-9 items-center justify-center rounded-lg bg-surface-alt active:opacity-60';
  return (
    <View className="flex-row items-center gap-3">
      <Pressable accessibilityLabel="Decrease quantity" disabled={value <= min} onPress={() => step(-1)} className={`${btn} ${value <= min ? 'opacity-40' : ''}`}>
        <Minus size={16} color={colors.fg} />
      </Pressable>
      <Text className="min-w-6 text-center text-base font-semibold text-fg">{value}</Text>
      <Pressable accessibilityLabel="Increase quantity" disabled={value >= max} onPress={() => step(1)} className={`${btn} ${value >= max ? 'opacity-40' : ''}`}>
        <Plus size={16} color={colors.fg} />
      </Pressable>
    </View>
  );
}

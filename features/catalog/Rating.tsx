import { Text, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { useTheme } from '@/theme';

export function Rating({ value, count }: { value: number; count?: number }) {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center gap-1" accessibilityLabel={`Rated ${value} out of 5`}>
      <Star size={13} color={colors.accent} fill={colors.accent} />
      <Text className="text-xs font-semibold text-fg">{value.toFixed(1)}</Text>
      {count !== undefined ? <Text className="text-xs text-muted">({count.toLocaleString()})</Text> : null}
    </View>
  );
}

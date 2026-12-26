import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useTheme } from '@/theme';

export function SettingRow({ icon, label, detail, onPress }: { icon: ReactNode; label: string; detail?: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="flex-row items-center gap-3 px-4 py-4 active:bg-surface-alt">
      <View className="h-9 w-9 items-center justify-center rounded-lg bg-surface-alt">{icon}</View>
      <Text className="flex-1 text-base font-medium text-fg">{label}</Text>
      {detail ? <Text className="text-sm text-muted">{detail}</Text> : null}
      <ChevronRight size={18} color={colors.muted} />
    </Pressable>
  );
}

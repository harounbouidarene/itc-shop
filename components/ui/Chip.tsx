import { Pressable, Text } from 'react-native';

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      className={`rounded-full border px-4 py-2 active:opacity-70 ${selected ? 'border-primary bg-primary' : 'border-border bg-surface'}`}
    >
      <Text className={`text-sm font-medium ${selected ? 'text-primary-fg' : 'text-fg'}`}>{label}</Text>
    </Pressable>
  );
}

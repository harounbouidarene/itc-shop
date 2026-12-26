import { Pressable, Text, View } from 'react-native';

interface Props<T extends string> { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }

export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View className="flex-row rounded-xl bg-surface-alt p-1">
      {options.map((o) => (
        <Pressable
          key={o.value}
          onPress={() => onChange(o.value)}
          accessibilityRole="button"
          accessibilityState={{ selected: o.value === value }}
          className={`flex-1 items-center rounded-lg py-2 ${o.value === value ? 'bg-surface' : ''}`}
        >
          <Text className={`text-sm font-medium ${o.value === value ? 'text-fg' : 'text-muted'}`}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

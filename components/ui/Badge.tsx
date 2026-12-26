import { Text, View } from 'react-native';

type Tone = 'accent' | 'primary' | 'danger' | 'neutral';

const tones: Record<Tone, { box: string; text: string }> = {
  accent: { box: 'bg-accent', text: 'text-fg' },
  primary: { box: 'bg-primary', text: 'text-primary-fg' },
  danger: { box: 'bg-danger', text: 'text-primary-fg' },
  neutral: { box: 'bg-surface-alt', text: 'text-muted' },
};

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  return (
    <View className={`self-start rounded-md px-2 py-0.5 ${tones[tone].box}`}>
      <Text className={`text-xs font-semibold ${tones[tone].text}`}>{label}</Text>
    </View>
  );
}

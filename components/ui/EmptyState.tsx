import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button } from './Button';

interface Props { icon: ReactNode; title: string; message: string; actionLabel?: string; onAction?: () => void }

/** Used for empty lists AND error states: an empty screen should always tell people what to do next. */
export function EmptyState({ icon, title, message, actionLabel, onAction }: Props) {
  return (
    <Animated.View entering={FadeInDown.duration(300)} className="items-center px-8 py-16">
      <View className="mb-5 h-20 w-20 items-center justify-center rounded-full bg-surface-alt">{icon}</View>
      <Text className="mb-1 text-center text-xl font-bold text-fg">{title}</Text>
      <Text className="mb-6 text-center text-base text-muted">{message}</Text>
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} /> : null}
    </Animated.View>
  );
}

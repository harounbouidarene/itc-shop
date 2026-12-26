import type { ReactNode } from 'react';
import { Pressable } from 'react-native';

interface Props { icon: ReactNode; onPress: () => void; label: string; floating?: boolean }

/** Round 44pt touch target (Apple/Google minimum). `floating` = elevated surface for use over images. */
export function IconButton({ icon, onPress, label, floating }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      className={`h-11 w-11 items-center justify-center rounded-full active:opacity-70 ${floating ? 'bg-surface/90' : 'bg-transparent'}`}
    >
      {icon}
    </Pressable>
  );
}

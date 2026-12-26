import type { ReactNode } from 'react';
import { View } from 'react-native';

/** Surface primitive: one place to change card radius/border for the whole app. */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <View className={`rounded-2xl border border-border bg-surface ${className}`}>{children}</View>;
}

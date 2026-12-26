import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '@/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  className?: string;
}

const container: Record<Variant, string> = {
  primary: 'bg-primary',
  secondary: 'bg-surface-alt border border-border',
  ghost: 'bg-transparent',
  danger: 'bg-danger',
};
const label: Record<Variant, string> = {
  primary: 'text-primary-fg', secondary: 'text-fg', ghost: 'text-primary', danger: 'text-primary-fg',
};
const sizes: Record<Size, string> = { sm: 'h-9 px-4', md: 'h-12 px-5', lg: 'h-14 px-6' };

/**
 * WHY the press animation lives on the UI thread: `useSharedValue` + `useAnimatedStyle` update the
 * transform natively, so the button feels instant even if the JS thread is busy rendering a list.
 */
export function Button({ title, onPress, variant = 'primary', size = 'md', loading, disabled, icon, className = '' }: ButtonProps) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.96, { damping: 15, stiffness: 300 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 12, stiffness: 260 }); }}
    >
      <Animated.View
        style={style}
        className={`flex-row items-center justify-center gap-2 rounded-xl ${sizes[size]} ${container[variant]} ${inactive ? 'opacity-50' : ''} ${className}`}
      >
        {loading ? (
          <ActivityIndicator color={variant === 'primary' || variant === 'danger' ? colors['primary-fg'] : colors.primary} />
        ) : (
          <>
            {icon}
            <Text className={`text-base font-semibold ${label[variant]}`}>{title}</Text>
          </>
        )}
      </Animated.View>
    </Pressable>
  );
}

import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, Info, XCircle } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { useUIStore } from '@/store/ui';

/**
 * Mounted once in app/_layout.tsx, ABOVE the navigator, so toasts survive screen changes.
 * Anything can fire one via `toast.success(...)` from store/ui — no prop drilling, no context.
 * `entering/exiting/layout` are Reanimated layout animations: we describe the effect, the library runs it natively.
 */
export function ToastHost() {
  const toasts = useUIStore((s) => s.toasts);
  const dismiss = useUIStore((s) => s.dismissToast);
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const icon = (kind: 'success' | 'error' | 'info') =>
    kind === 'success' ? <CheckCircle2 size={20} color={colors.success} />
    : kind === 'error' ? <XCircle size={20} color={colors.danger} />
    : <Info size={20} color={colors.primary} />;

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, gap: 8 }}>
      {toasts.map((t) => (
        <Animated.View
          key={t.id}
          entering={FadeInUp.springify().damping(16)}
          exiting={FadeOutUp.duration(180)}
          layout={LinearTransition.springify()}
          className="flex-row items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 shadow-lg"
        >
          {icon(t.kind)}
          <Text className="flex-1 text-sm font-medium text-fg">{t.message}</Text>
          {t.action ? (
            <Pressable onPress={() => { t.action?.onPress(); dismiss(t.id); }} hitSlop={8}>
              <Text className="text-sm font-bold text-primary">{t.action.label}</Text>
            </Pressable>
          ) : null}
        </Animated.View>
      ))}
    </View>
  );
}

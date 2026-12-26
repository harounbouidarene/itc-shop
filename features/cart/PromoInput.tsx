import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Tag, X } from 'lucide-react-native';
import { Button } from '@/components/ui';
import { useTheme } from '@/theme';
import { api } from '@/services';
import { useCartStore } from '@/store/cart';
import { toast } from '@/store/ui';

export function PromoInput({ subtotal }: { subtotal: number }) {
  const { colors } = useTheme();
  const promo = useCartStore((s) => s.promo);
  const applyPromo = useCartStore((s) => s.applyPromo);
  const removePromo = useCartStore((s) => s.removePromo);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const apply = () => {
    if (!code.trim()) return;
    setLoading(true);
    setError(undefined);
    api
      .validatePromo(code, subtotal)
      .then((p) => { applyPromo(p); setCode(''); toast.success(`${p.code} applied`); })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  };

  if (promo) {
    return (
      <View className="flex-row items-center justify-between rounded-xl border border-primary/40 bg-primary/10 px-4 py-3">
        <View className="flex-row items-center gap-2">
          <Tag size={18} color={colors.primary} />
          <View>
            <Text className="text-sm font-bold text-fg">{promo.code}</Text>
            <Text className="text-xs text-muted">{promo.label}</Text>
          </View>
        </View>
        <Pressable accessibilityLabel="Remove promo code" hitSlop={10} onPress={removePromo}><X size={18} color={colors.muted} /></Pressable>
      </View>
    );
  }

  return (
    <View>
      <View className="flex-row gap-2">
        <TextInput
          value={code} onChangeText={(t) => { setCode(t); setError(undefined); }}
          autoCapitalize="characters" autoCorrect={false} placeholder="Promo code (try WELCOME10)" placeholderTextColor={colors.muted}
          onSubmitEditing={apply} returnKeyType="done"
          className={`h-12 flex-1 rounded-xl border bg-surface px-4 text-base text-fg ${error ? 'border-danger' : 'border-border'}`}
        />
        <Button title="Apply" variant="secondary" loading={loading} onPress={apply} />
      </View>
      {error ? <Text className="mt-1.5 text-sm text-danger">{error}</Text> : null}
    </View>
  );
}

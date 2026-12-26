import { Text, View } from 'react-native';
import { BottomSheet, Badge, Skeleton } from '@/components/ui';
import { api } from '@/services';
import { useRequest } from '@/hooks/useRequest';

function AddressList() {
  const { data, loading, error } = useRequest(() => api.getAddresses(), []);
  if (loading && !data) return <View className="gap-3 py-2"><Skeleton height={72} radius={14} /><Skeleton height={72} radius={14} /></View>;
  if (error || !data) return <Text className="py-6 text-center text-muted">We couldn’t load your addresses.</Text>;
  return (
    <View className="gap-3 py-2">
      {data.map((a) => (
        <View key={a.id} className="rounded-xl border border-border p-3">
          <View className="mb-0.5 flex-row items-center justify-between"><Text className="font-semibold text-fg">{a.fullName}</Text>{a.isDefault ? <Badge tone="primary" label="Default" /> : null}</View>
          <Text className="text-sm text-muted">{a.line1}, {a.city} {a.postalCode}</Text>
          <Text className="text-sm text-muted">{a.country}</Text>
        </View>
      ))}
    </View>
  );
}

export const AddressesSheet = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => (
  <BottomSheet visible={visible} onClose={onClose} title="Saved addresses"><AddressList /></BottomSheet>
);

import { Text, View } from 'react-native';
import { BottomSheet, Skeleton } from '@/components/ui';
import { api } from '@/services';
import { useRequest } from '@/hooks/useRequest';
import { formatDate, formatPrice } from '@/utils/format';

function OrdersList() {
  const { data, loading, error } = useRequest(() => api.getOrders(), []);
  if (loading && !data) return <View className="gap-3 py-2"><Skeleton height={64} radius={14} /><Skeleton height={64} radius={14} /></View>;
  if (error) return <Text className="py-6 text-center text-muted">We couldn’t load your orders. Close and reopen to retry.</Text>;
  if (!data?.length) return <Text className="py-6 text-center text-muted">No orders yet. Place one and it will show up here.</Text>;
  return (
    <View className="gap-3 py-2">
      {data.map((o) => (
        <View key={o.id} className="rounded-xl border border-border p-3">
          <View className="flex-row justify-between"><Text className="font-semibold text-fg">{o.id}</Text><Text className="font-semibold text-fg">{formatPrice(o.total)}</Text></View>
          <Text className="text-sm text-muted">{formatDate(o.createdAt)} · {o.itemCount} items · {o.status}</Text>
        </View>
      ))}
    </View>
  );
}

// The list component mounts only while the sheet is open (BottomSheet returns null when closed) => fresh data each open.
export const OrdersSheet = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => (
  <BottomSheet visible={visible} onClose={onClose} title="Your orders"><OrdersList /></BottomSheet>
);

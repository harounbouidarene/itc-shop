import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapPin, Package, RotateCcw } from 'lucide-react-native';
import { Card, Segmented } from '@/components/ui';
import { useTheme } from '@/theme';
import { useThemeStore, type ThemeMode } from '@/store/theme';
import { selectCartCount, useCartStore } from '@/store/cart';
import { useWishlistStore } from '@/store/wishlist';
import { toast } from '@/store/ui';
import { SettingRow } from '@/features/profile/SettingRow';
import { OrdersSheet } from '@/features/profile/OrdersSheet';
import { AddressesSheet } from '@/features/profile/AddressesSheet';

const Stat = ({ label, value }: { label: string; value: number }) => (
  <View className="flex-1 items-center py-3">
    <Text className="text-2xl font-bold text-fg">{value}</Text>
    <Text className="text-xs text-muted">{label}</Text>
  </View>
);

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);
  const cartCount = useCartStore(selectCartCount);
  const clearCart = useCartStore((s) => s.clear);
  const wishlist = useWishlistStore((s) => s.items);
  const [sheet, setSheet] = useState<'orders' | 'addresses' | null>(null);

  // "Orders" and "Addresses" open sheets instead of new screens: the template keeps a strict 7-screen budget,
  // and sheets are a good fit for short, read-mostly lists. Promote them to routes in a client project if they grow.
  return (
    <ScrollView style={{ paddingTop: insets.top }} className="flex-1 bg-bg" contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 20 }}>
      <Text className="text-3xl font-bold text-fg">Profile</Text>

      <Card className="items-center gap-3 p-5">
        <Image source={require('../../assets/images/itc-logo.png')} contentFit="cover"
          style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 1, borderColor: colors.primary }} />
        <View className="items-center">
          <Text className="text-xl font-bold text-fg">ITC</Text>
          <Text className="text-sm text-muted">Official ITC Club profile</Text>
        </View>
        <View className="mt-1 w-full flex-row border-t border-border">
          <Stat label="In cart" value={cartCount} />
          <View className="w-px bg-border" />
          <Stat label="Saved" value={wishlist.length} />
        </View>
      </Card>

      <View>
        <Text className="mb-2 text-base font-semibold text-fg">Appearance</Text>
        <Segmented<ThemeMode> value={mode} onChange={setMode}
          options={[{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
      </View>

      <Card className="overflow-hidden">
        <SettingRow icon={<Package size={18} color={colors.fg} />} label="Orders" onPress={() => setSheet('orders')} />
        <View className="ml-16 h-px bg-border" />
        <SettingRow icon={<MapPin size={18} color={colors.fg} />} label="Addresses" onPress={() => setSheet('addresses')} />
        <View className="ml-16 h-px bg-border" />
        <SettingRow icon={<RotateCcw size={18} color={colors.fg} />} label="Reset demo data" detail="Cart and wishlist"
          onPress={() => { clearCart(); wishlist.forEach((p) => useWishlistStore.getState().setSaved(p, false)); toast.success('Demo data cleared'); }} />
      </Card>

      <OrdersSheet visible={sheet === 'orders'} onClose={() => setSheet(null)} />
      <AddressesSheet visible={sheet === 'addresses'} onClose={() => setSheet(null)} />
    </ScrollView>
  );
}

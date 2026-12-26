import { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Check, ChevronDown } from 'lucide-react-native';
import { useController, type Control } from 'react-hook-form';
import { BottomSheet, FormField } from '@/components/ui';
import { useTheme } from '@/theme';
import { WILAYAS } from '@/utils/wilayas';
import type { AddressForm } from './schemas';

export function ShippingStep({ control }: { control: Control<AddressForm> }) {
  const { colors } = useTheme();
  const [wilayaPickerOpen, setWilayaPickerOpen] = useState(false);
  const { field, fieldState } = useController({ control, name: 'wilayaCode' });
  const selectedWilaya = WILAYAS.find((wilaya) => wilaya.code === field.value);

  return (
    <>
      <FormField control={control} name="fullName" label="Full name" autoComplete="name" textContentType="name" />
      <FormField control={control} name="phone" label="Phone" keyboardType="phone-pad" autoComplete="tel" />
      <FormField control={control} name="line1" label="Street address" autoComplete="street-address" />
      <View className="mb-4">
        <Text className="mb-1.5 text-sm font-medium text-muted">Wilaya</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choose delivery wilaya"
          onPress={() => setWilayaPickerOpen(true)}
          className={`h-12 flex-row items-center justify-between rounded-xl border bg-surface px-4 ${fieldState.error ? 'border-danger' : 'border-border'}`}
        >
          <Text className={selectedWilaya ? 'text-base text-fg' : 'text-base text-muted'}>
            {selectedWilaya ? `${selectedWilaya.code} · ${selectedWilaya.arName} (${selectedWilaya.name})` : 'Select a wilaya'}
          </Text>
          <ChevronDown size={18} color={colors.muted} />
        </Pressable>
        {fieldState.error ? <Text className="mt-1 text-sm text-danger">{fieldState.error.message}</Text> : null}
      </View>
      <FormField control={control} name="city" label="City" />
      <FormField control={control} name="postalCode" label="Postal code" autoCapitalize="characters" />
      <FormField control={control} name="country" label="Country" />
      <BottomSheet visible={wilayaPickerOpen} onClose={() => setWilayaPickerOpen(false)} title="Choose your wilaya">
        <FlatList
          data={WILAYAS}
          keyExtractor={(wilaya) => wilaya.code}
          style={{ maxHeight: 460 }}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const selected = item.code === field.value;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  field.onChange(item.code);
                  field.onBlur();
                  setWilayaPickerOpen(false);
                }}
                className="flex-row items-center justify-between border-b border-border py-3"
              >
                <Text className="text-base text-fg">{item.code} · {item.arName} ({item.name})</Text>
                {selected ? <Check size={18} color={colors.primary} /> : null}
              </Pressable>
            );
          }}
        />
      </BottomSheet>
    </>
  );
}

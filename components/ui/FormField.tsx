import { Text, TextInput, View, type TextInputProps } from 'react-native';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { useTheme } from '@/theme';

interface Props<T extends FieldValues> extends Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur'> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  /** Optional input formatter (e.g. insert spaces in a card number) applied before the value reaches the form. */
  format?: (raw: string) => string;
}

/**
 * react-hook-form is UNCONTROLLED by default, which is fast on web but awkward for RN inputs.
 * <Controller> bridges the two: the form owns the value, this component renders it and reports edits back.
 * Validation messages come from the zod schema through @hookform/resolvers — the UI only displays them.
 */
export function FormField<T extends FieldValues>({ control, name, label, format, ...inputProps }: Props<T>) {
  const { colors } = useTheme();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View className="mb-4">
          <Text className="mb-1.5 text-sm font-medium text-muted">{label}</Text>
          <TextInput
            {...inputProps}
            value={String(field.value ?? '')}
            onChangeText={(t) => field.onChange(format ? format(t) : t)}
            onBlur={field.onBlur}
            placeholderTextColor={colors.muted}
            className={`h-12 rounded-xl border bg-surface px-4 text-base text-fg ${fieldState.error ? 'border-danger' : 'border-border'}`}
          />
          {fieldState.error ? <Text className="mt-1 text-sm text-danger">{fieldState.error.message}</Text> : null}
        </View>
      )}
    />
  );
}

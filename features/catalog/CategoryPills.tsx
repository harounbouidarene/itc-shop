import { Pressable, ScrollView, Text, View } from 'react-native';
import { Footprints, HardHat, Layers3, PersonStanding, Shirt, Watch } from 'lucide-react-native';
import { Skeleton } from '@/components/ui';
import { useTheme } from '@/theme';
import { useCategories } from './hooks';
import type { CategoryId } from '@/types';

interface Props { selected?: CategoryId; onSelect: (id?: CategoryId) => void }

const CATEGORY_ICONS = {
  shoes: Footprints,
  pants: PersonStanding,
  tshirts: Shirt,
  jackets: Layers3,
  watches: Watch,
  caps: HardHat,
};

export function CategoryPills({ selected, onSelect }: Props) {
  const { data, loading } = useCategories();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
      {loading && !data
        ? [0, 1, 2, 3].map((n) => <Skeleton key={n} width={96} height={38} radius={19} />)
        : (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: !selected }}
              onPress={() => onSelect(undefined)}
              className={`flex-row items-center gap-2 rounded-full border px-4 py-2 active:opacity-70 ${!selected ? 'border-primary bg-primary' : 'border-border bg-surface'}`}
            >
              <Text className={`text-sm font-medium ${!selected ? 'text-primary-fg' : 'text-fg'}`}>All</Text>
            </Pressable>
            {data?.map((c) => (
              <CategoryPill key={c.id} id={c.id} label={c.label} selected={selected === c.id} onSelect={() => onSelect(c.id)} />
            ))}
          </>
        )}
      <View className="w-2" />
    </ScrollView>
  );
}

function CategoryPill({ id, label, selected, onSelect }: { id: CategoryId; label: string; selected: boolean; onSelect: () => void }) {
  const { colors } = useTheme();
  const Icon = CATEGORY_ICONS[id];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onSelect}
      className={`flex-row items-center gap-2 rounded-full border px-4 py-2 active:opacity-70 ${selected ? 'border-primary bg-primary' : 'border-border bg-surface'}`}
    >
      <Icon size={16} color={selected ? colors['primary-fg'] : colors.fg} />
      <Text className={`text-sm font-medium ${selected ? 'text-primary-fg' : 'text-fg'}`}>{label}</Text>
    </Pressable>
  );
}

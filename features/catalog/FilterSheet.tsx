import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BottomSheet, Button, Chip } from '@/components/ui';
import { BRAND_NAMES } from '@/types';
import { useCategories } from './hooks';
import { DEFAULT_FILTERS, PRICE_OPTIONS, SORT_OPTIONS, type Filters } from './filters';

interface Props { visible: boolean; value: Filters; onClose: () => void; onApply: (f: Filters) => void }

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View className="mb-5">
    <Text className="mb-2 text-base font-semibold text-fg">{title}</Text>
    <View className="flex-row flex-wrap gap-2">{children}</View>
  </View>
);

/**
 * Edits a DRAFT copy and only commits on "Show results". That's why cancelling (drag down) never changes the list,
 * and why the list doesn't refetch on every chip tap.
 */
export function FilterSheet({ visible, value, onClose, onApply }: Props) {
  const [draft, setDraft] = useState(value);
  const { data: categories } = useCategories();

  useEffect(() => { if (visible) setDraft(value); }, [visible, value]);

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Filter and sort">
      <ScrollView showsVerticalScrollIndicator={false} className="mt-2">
        <Section title="Sort by">
          {SORT_OPTIONS.map((o) => <Chip key={o.value} label={o.label} selected={draft.sort === o.value} onPress={() => setDraft({ ...draft, sort: o.value })} />)}
        </Section>
        <Section title="Category">
          <Chip label="All" selected={!draft.category} onPress={() => setDraft({ ...draft, category: undefined })} />
          {categories?.map((c) => <Chip key={c.id} label={c.label} selected={draft.category === c.id} onPress={() => setDraft({ ...draft, category: c.id })} />)}
        </Section>
        <Section title="Brand">
          <Chip label="All" selected={!draft.brand} onPress={() => setDraft({ ...draft, brand: undefined })} />
          {BRAND_NAMES.map((brand) => <Chip key={brand} label={brand} selected={draft.brand === brand} onPress={() => setDraft({ ...draft, brand })} />)}
        </Section>
        <Section title="Price">
          {PRICE_OPTIONS.map((o) => <Chip key={o.value} label={o.label} selected={draft.price === o.value} onPress={() => setDraft({ ...draft, price: o.value })} />)}
        </Section>
        <Section title="Rating">
          <Chip label="Any" selected={!draft.minRating} onPress={() => setDraft({ ...draft, minRating: undefined })} />
          <Chip label="4.0 and up" selected={draft.minRating === 4} onPress={() => setDraft({ ...draft, minRating: 4 })} />
          <Chip label="4.5 and up" selected={draft.minRating === 4.5} onPress={() => setDraft({ ...draft, minRating: 4.5 })} />
        </Section>
      </ScrollView>
      <View className="flex-row gap-3 pt-2">
        <View className="flex-1"><Button title="Reset" variant="secondary" onPress={() => setDraft(DEFAULT_FILTERS)} /></View>
        <View className="flex-[2]"><Button title="Show results" onPress={() => { onApply(draft); onClose(); }} /></View>
      </View>
    </BottomSheet>
  );
}

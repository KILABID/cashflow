import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import type { Category } from '@/shared/api/types';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { SegmentedFilter } from '@/shared/components/ui/segmented-filter';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import type { DateRangePreset, TypeFilter } from '@/features/transactions/hooks/use-transactions-data';

const TYPE_OPTIONS = [
  { key: 'all', label: 'Semua' },
  { key: 'expense', label: 'Pengeluaran' },
  { key: 'income', label: 'Pemasukan' },
] as const;

const DATE_PRESETS = [
  { key: 'all', label: 'Semua tanggal' },
  { key: 'month', label: 'Bulan ini' },
  { key: '7days', label: '7 hari terakhir' },
] as const;

interface TransactionFiltersProps {
  typeFilter: TypeFilter;
  categoryFilter: string;
  datePreset: DateRangePreset;
  categories: Category[];
  onSelectType: (type: TypeFilter) => void;
  onSelectCategory: (categoryId: string) => void;
  onSelectDatePreset: (preset: DateRangePreset) => void;
}

export function TransactionFilters({
  typeFilter,
  categoryFilter,
  datePreset,
  categories,
  onSelectType,
  onSelectCategory,
  onSelectDatePreset,
}: TransactionFiltersProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const renderChip = (key: string, label: string, active: boolean, onPress: () => void) => (
    <Pressable
      key={key}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.text : colors.backgroundElement,
          borderColor: active ? colors.text : colors.border,
        },
      ]}
    >
      <ThemedText
        style={[styles.chipText, { color: active ? colors.background : colors.text }]}
      >
        {label}
      </ThemedText>
    </Pressable>
  );

  return (
    <>
      <SegmentedFilter options={TYPE_OPTIONS} value={typeFilter} onChange={onSelectType} />

      <View style={styles.subFiltersWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {renderChip('all', 'Semua kategori', categoryFilter === 'all', () =>
            onSelectCategory('all')
          )}
          {categories.map((cat) =>
            renderChip(cat.id, cat.name, categoryFilter === cat.id, () =>
              onSelectCategory(cat.id)
            )
          )}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {DATE_PRESETS.map((preset) =>
            renderChip(preset.key, preset.label, datePreset === preset.key, () =>
              onSelectDatePreset(preset.key)
            )
          )}
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  subFiltersWrap: {
    marginHorizontal: -4,
    gap: Spacing.two,
  },
  chipsScroll: {
    paddingHorizontal: 4,
    gap: Spacing.two,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: Spacing.three - 2,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

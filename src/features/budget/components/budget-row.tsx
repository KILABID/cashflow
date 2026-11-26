import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Budget } from '@/features/budget/api';
import { Badge } from '@/shared/components/ui/badge';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { formatIDR } from '@/shared/utils/format';

interface BudgetRowProps {
  budget: Budget;
  categoryName?: string;
  showDivider?: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function BudgetRow({
  budget,
  categoryName,
  showDivider = false,
  onEdit,
  onDelete,
}: BudgetRowProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const overbudget = budget.is_overbudget;
  const pct = Math.max(0, Math.min(100, Math.round(budget.percentage_used)));
  const title = budget.category_id ? categoryName || 'Kategori' : 'Total Bulanan';

  return (
    <Pressable
      onPress={onEdit}
      style={({ pressed }) => [
        styles.row,
        showDivider && {
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
        },
        pressed && { backgroundColor: colors.backgroundElement },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <ThemedText numberOfLines={1} style={[styles.title, { color: colors.text }]}>
            {title}
          </ThemedText>
          {overbudget && <Badge label="Overbudget" variant="expense" />}
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={onEdit}
            hitSlop={8}
            style={[styles.iconBtn, { backgroundColor: colors.backgroundElement }]}
          >
            <SymbolView
              name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
              size={14}
              tintColor={colors.text}
            />
          </Pressable>
          <Pressable
            onPress={onDelete}
            hitSlop={8}
            style={[
              styles.iconBtn,
              {
                backgroundColor:
                  scheme === 'dark' ? 'rgba(248, 113, 113, 0.14)' : 'rgba(239, 68, 68, 0.08)',
              },
            ]}
          >
            <SymbolView
              name={{ ios: 'trash', android: 'delete', web: 'delete' }}
              size={14}
              tintColor={colors.danger}
            />
          </Pressable>
        </View>
      </View>

      <View style={[styles.progressTrack, { backgroundColor: colors.backgroundElement }]}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${pct}%`,
              backgroundColor: overbudget ? colors.danger : colors.text,
            },
          ]}
        />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBlock}>
          <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
            Terpakai ({budget.percentage_used.toFixed(0)}%)
          </ThemedText>
          <ThemedText style={[styles.statValue, { color: overbudget ? colors.danger : colors.text }]}>
            {formatIDR(budget.spent_amount)}
          </ThemedText>
        </View>

        <View style={[styles.statBlock, styles.statCenter]}>
          <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
            Batas
          </ThemedText>
          <ThemedText style={[styles.statValue, { color: colors.text }]}>
            {formatIDR(budget.amount)}
          </ThemedText>
        </View>

        <View style={[styles.statBlock, styles.statRight]}>
          <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
            Sisa
          </ThemedText>
          <ThemedText
            style={[
              styles.statValue,
              { color: overbudget ? colors.danger : colors.success },
            ]}
          >
            {formatIDR(budget.remaining_amount)}
          </ThemedText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.two + 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  titleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    height: 6,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.full,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  statBlock: {
    flex: 1,
    gap: 2,
  },
  statCenter: {
    alignItems: 'center',
  },
  statRight: {
    alignItems: 'flex-end',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});

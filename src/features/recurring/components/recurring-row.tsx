import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import type { RecurringFrequency, RecurringTransaction } from '@/features/recurring/api';
import { Badge } from '@/shared/components/ui/badge';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { formatDateID, formatIDR } from '@/shared/utils/format';

const FREQUENCY_LABEL: Record<RecurringFrequency, string> = {
  daily: 'hari',
  weekly: 'minggu',
  monthly: 'bulan',
  yearly: 'tahun',
};

export function formatScheduleLabel(frequency: RecurringFrequency, intervalCount: number): string {
  const unit = FREQUENCY_LABEL[frequency] ?? frequency;
  return intervalCount <= 1 ? `Setiap ${unit}` : `Setiap ${intervalCount} ${unit}`;
}

interface RecurringRowProps {
  item: RecurringTransaction;
  categoryName?: string;
  showDivider?: boolean;
  toggling?: boolean;
  onToggleStatus: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function RecurringRow({
  item,
  categoryName,
  showDivider = false,
  toggling = false,
  onToggleStatus,
  onEdit,
  onDelete,
}: RecurringRowProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const isIncome = item.type === 'income';
  const title = item.merchant || item.description || categoryName || 'Transaksi Berulang';
  const schedule = formatScheduleLabel(item.frequency, item.interval_count);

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
        <View style={styles.titleBlock}>
          <View style={styles.titleLine}>
            <ThemedText numberOfLines={1} style={[styles.title, { color: colors.text }]}>
              {title}
            </ThemedText>
            <Badge
              label={item.is_active ? 'Aktif' : 'Dijeda'}
              variant={item.is_active ? 'inverted' : 'neutral'}
            />
          </View>
          <ThemedText numberOfLines={1} style={[styles.meta, { color: colors.textSecondary }]}>
            {categoryName ? `${categoryName} • ` : ''}
            {schedule}
          </ThemedText>
        </View>

        <ThemedText style={[styles.amount, { color: isIncome ? colors.success : colors.text }]}>
          {formatIDR(item.amount, { type: item.type })}
        </ThemedText>
      </View>

      <View style={styles.bottomRow}>
        <ThemedText style={[styles.nextRun, { color: colors.textSecondary }]}>
          Berikutnya: {formatDateID(item.next_run_at)}
        </ThemedText>

        <View style={styles.actions}>
          <Pressable
            onPress={onToggleStatus}
            disabled={toggling}
            hitSlop={8}
            style={[
              styles.actionPill,
              {
                backgroundColor: colors.backgroundElement,
                borderColor: colors.border,
                opacity: toggling ? 0.5 : 1,
              },
            ]}
          >
            <SymbolView
              name={{
                ios: item.is_active ? 'pause.fill' : 'play.fill',
                android: item.is_active ? 'pause' : 'play_arrow',
                web: item.is_active ? 'pause' : 'play_arrow',
              }}
              size={12}
              tintColor={colors.text}
            />
            <ThemedText style={[styles.actionPillText, { color: colors.text }]}>
              {item.is_active ? 'Jeda' : 'Lanjutkan'}
            </ThemedText>
          </Pressable>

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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  titleBlock: {
    flex: 1,
    gap: 3,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    flexShrink: 1,
  },
  meta: {
    fontSize: 12,
  },
  amount: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  nextRun: {
    fontSize: 12,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.two + 2,
    height: 30,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  actionPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

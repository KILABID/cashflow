import { StyleSheet, View } from 'react-native';

import type { CategorySummaryItem } from '@/shared/api/types';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { formatIDR } from '@/shared/utils/format';

interface CategoryBreakdownCardProps {
  items: CategorySummaryItem[];
  maxTotal: number;
  loading: boolean;
}

export function CategoryBreakdownCard({
  items,
  maxTotal,
  loading,
}: CategoryBreakdownCardProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  return (
    <GlassCard>
      {loading ? (
        <View style={styles.skeletonList}>
          <Skeleton height={38} />
          <Skeleton height={38} />
          <Skeleton height={38} />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.emptyBlock}>
          <ThemedText type="small" themeColor="textSecondary">
            Belum ada aktivitas kategori pada periode ini.
          </ThemedText>
        </View>
      ) : (
        <View style={styles.list}>
          {items.map((item, idx) => {
            const ratio = Math.max(0.06, item.total / maxTotal);
            return (
              <View
                key={`${item.category_id}-${item.type}`}
                style={[
                  styles.item,
                  idx > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: colors.border,
                    paddingTop: Spacing.three,
                  },
                ]}
              >
                <View style={styles.topRow}>
                  <View style={styles.nameRow}>
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor:
                            item.type === 'income' ? colors.success : colors.danger,
                        },
                      ]}
                    />
                    <ThemedText type="smallBold" style={{ color: colors.text }}>
                      {item.category_name}
                    </ThemedText>
                    <ThemedText style={[styles.countText, { color: colors.textSecondary }]}>
                      ({item.count})
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.tabularAmount, { color: colors.text }]}>
                    {formatIDR(item.total)}
                  </ThemedText>
                </View>

                <View
                  style={[styles.progressTrack, { backgroundColor: colors.backgroundElement }]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.round(ratio * 100)}%`,
                        backgroundColor: colors.text,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  skeletonList: {
    gap: Spacing.three,
  },
  emptyBlock: {
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
  list: {
    gap: Spacing.three,
  },
  item: {
    gap: Spacing.two,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    flex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  countText: {
    fontSize: 12,
    fontWeight: '500',
  },
  tabularAmount: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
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
});

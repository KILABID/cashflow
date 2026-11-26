import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/shared/components/ui/themed-text';
import { Badge } from '@/shared/components/ui/badge';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Colors, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { formatIDR } from '@/shared/utils/format';

interface BalanceHeroCardProps {
  periodLabel: string;
  netBalance: number;
  totalIncome: number;
  totalExpense: number;
  loading: boolean;
}

export function BalanceHeroCard({
  periodLabel,
  netBalance,
  totalIncome,
  totalExpense,
  loading,
}: BalanceHeroCardProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  return (
    <GlassCard variant="hero" style={styles.heroCard}>
      <View style={styles.topRow}>
        <ThemedText style={styles.label}>Saldo bersih</ThemedText>
        <Badge label={periodLabel} variant="inverted" />
      </View>

      {loading ? (
        <Skeleton
          width={220}
          height={40}
          style={{ marginTop: Spacing.two, marginBottom: Spacing.four }}
        />
      ) : (
        <ThemedText style={styles.amount}>{formatIDR(netBalance)}</ThemedText>
      )}

      <View style={styles.divider} />

      <View style={styles.split}>
        <View style={styles.stat}>
          <View style={styles.statHeader}>
            <View style={[styles.dot, { backgroundColor: colors.success }]} />
            <ThemedText style={styles.statLabel}>Pemasukan</ThemedText>
          </View>
          {loading ? (
            <Skeleton width={100} height={22} style={{ marginTop: 6 }} />
          ) : (
            <ThemedText style={styles.statValue}>{formatIDR(totalIncome)}</ThemedText>
          )}
        </View>

        <View style={styles.verticalDivider} />

        <View style={styles.stat}>
          <View style={styles.statHeader}>
            <View style={[styles.dot, { backgroundColor: colors.danger }]} />
            <ThemedText style={styles.statLabel}>Pengeluaran</ThemedText>
          </View>
          {loading ? (
            <Skeleton width={100} height={22} style={{ marginTop: 6 }} />
          ) : (
            <ThemedText style={styles.statValue}>{formatIDR(totalExpense)}</ThemedText>
          )}
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    gap: Spacing.two,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 14,
    fontWeight: '500',
  },
  amount: {
    color: '#FFFFFF',
    fontSize: 34,
    lineHeight: 42,
    fontWeight: '700',
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
    marginTop: Spacing.one,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    marginVertical: Spacing.two,
  },
  split: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  stat: {
    flex: 1,
  },
  verticalDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 13,
    fontWeight: '500',
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginTop: 4,
  },
});

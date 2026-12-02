import { Link, useRouter, type Href } from 'expo-router';
import { SymbolView, type SFSymbol } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BalanceHeroCard } from '@/features/dashboard/components/balance-hero-card';
import { CategoryBreakdownCard } from '@/features/dashboard/components/category-breakdown-card';
import { useDashboardData, type PeriodMode } from '@/features/dashboard/hooks/use-dashboard-data';
import { TransactionFormModal } from '@/features/transactions/components/transaction-form-modal';
import { TransactionRow } from '@/features/transactions/components/transaction-row';
import { ErrorBanner } from '@/shared/components/ui/error-banner';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { SegmentedFilter } from '@/shared/components/ui/segmented-filter';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { ThemedView } from '@/shared/components/ui/themed-view';
import {
  BottomTabInset,
  Colors,
  MaxContentWidth,
  Radius,
  Shadow,
  Spacing,
} from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { getGreetingID } from '@/shared/utils/format';

const PERIOD_OPTIONS: readonly { key: PeriodMode; label: string }[] = [
  { key: 'month', label: 'Bulan ini' },
  { key: 'all', label: 'Semua' },
];

interface QuickFeatureItem {
  href: Href;
  label: string;
  description: string;
  iosIcon: SFSymbol;
  androidIcon: string;
}

const QUICK_FEATURES: readonly QuickFeatureItem[] = [
  {
    href: '/budgets',
    label: 'Budget',
    description: 'Batas pengeluaran bulanan',
    iosIcon: 'creditcard.fill',
    androidIcon: 'account_balance_wallet',
  },
  {
    href: '/recurring',
    label: 'Jadwal berulang',
    description: 'Langganan & tagihan rutin',
    iosIcon: 'arrow.trianglehead.2.clockwise',
    androidIcon: 'autorenew',
  },
  {
    href: '/analytics',
    label: 'Analitik',
    description: 'Grafik tren & prediksi',
    iosIcon: 'chart.bar.fill',
    androidIcon: 'bar_chart',
  },
  {
    href: '/analytics/suggestions',
    label: 'Rekomendasi',
    description: 'Saran penghematan',
    iosIcon: 'lightbulb.fill',
    androidIcon: 'lightbulb',
  },
];

export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const {
    period,
    setPeriod,
    user,
    summary,
    recentTransactions,
    categories,
    categoryMap,
    loading,
    refreshing,
    error,
    monthRange,
    totalIncome,
    totalExpense,
    netBalance,
    topCategories,
    maxCategoryTotal,
    loadDashboard,
  } = useDashboardData();

  const [formVisible, setFormVisible] = useState(false);

  const firstName = user?.name ? user.name.split(' ')[0] : '';

  return (
    <ThemedView type="background" style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + Spacing.three,
            paddingBottom: insets.bottom + BottomTabInset + Spacing.four,
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDashboard(true)}
            tintColor={colors.text}
          />
        }
      >
        <Animated.View entering={FadeInDown.duration(320)} style={styles.innerColumn}>
          <View style={styles.header}>
            <View style={styles.headerTextWrap}>
              <ThemedText type="small" themeColor="textSecondary">
                {getGreetingID()}
              </ThemedText>
              {loading && !user ? (
                <Skeleton width={160} height={28} style={{ marginTop: 4 }} />
              ) : (
                <ThemedText style={[styles.headerName, { color: colors.text }]}>
                  {firstName || 'Cashflow'}
                </ThemedText>
              )}
            </View>

            <SegmentedFilter
              options={PERIOD_OPTIONS}
              value={period}
              onChange={setPeriod}
              compact
            />
          </View>

          {Boolean(error) && (
            <ErrorBanner message={error ?? ''} onRetry={() => loadDashboard()} />
          )}

          <BalanceHeroCard
            periodLabel={period === 'month' ? monthRange.label : 'Keseluruhan'}
            netBalance={netBalance}
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            loading={loading && !summary}
          />

          <View style={styles.actionsRow}>
            <Pressable
              onPress={() => setFormVisible(true)}
              style={({ pressed }) => [
                styles.primaryAction,
                { backgroundColor: colors.text },
                Shadow.sm,
                pressed && styles.pressed,
              ]}
            >
              <SymbolView
                name={{ ios: 'plus', android: 'add', web: 'add' }}
                size={18}
                tintColor={colors.background}
              />
              <ThemedText style={[styles.primaryActionText, { color: colors.background }]}>
                Catat transaksi
              </ThemedText>
            </Pressable>

            <View style={styles.secondaryActionWrap}>
              <Link href="/categories" asChild>
                <Pressable
                  style={({ pressed }) => [
                    styles.secondaryAction,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    pressed && styles.pressed,
                  ]}
                >
                  <SymbolView
                    name={{ ios: 'square.grid.2x2', android: 'category', web: 'grid_view' }}
                    size={18}
                    tintColor={colors.text}
                  />
                  <ThemedText style={[styles.secondaryActionText, { color: colors.text }]}>
                    Kategori
                  </ThemedText>
                </Pressable>
              </Link>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
                Fitur cepat
              </ThemedText>
            </View>
            <View style={styles.featureRows}>
              <View style={styles.featureRow}>
                <FeatureButton item={QUICK_FEATURES[0]} />
                <FeatureButton item={QUICK_FEATURES[1]} />
              </View>
              <View style={styles.featureRow}>
                <FeatureButton item={QUICK_FEATURES[2]} />
                <FeatureButton item={QUICK_FEATURES[3]} />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
                Ringkasan kategori
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {period === 'month' ? monthRange.label : 'Semua waktu'}
              </ThemedText>
            </View>

            <CategoryBreakdownCard
              items={topCategories}
              maxTotal={maxCategoryTotal}
              loading={loading && !summary}
            />
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
                Transaksi terbaru
              </ThemedText>
              <Link href="/transactions" asChild>
                <Pressable>
                  <ThemedText type="smallBold" style={{ color: colors.text }}>
                    Lihat semua
                  </ThemedText>
                </Pressable>
              </Link>
            </View>

            <GlassCard noPadding>
              {loading && recentTransactions.length === 0 ? (
                <View style={styles.skeletonList}>
                  <Skeleton height={48} />
                  <Skeleton height={48} />
                  <Skeleton height={48} />
                </View>
              ) : recentTransactions.length === 0 ? (
                <View style={styles.emptyState}>
                  <ThemedText type="default" style={{ color: colors.text, fontWeight: '600' }}>
                    Belum ada transaksi
                  </ThemedText>
                  <ThemedText
                    type="small"
                    themeColor="textSecondary"
                    style={styles.emptyDescription}
                  >
                    Catat pemasukan atau pengeluaran pertama Anda untuk melihat ringkasan di sini.
                  </ThemedText>
                  <Pressable
                    onPress={() => setFormVisible(true)}
                    style={[styles.emptyCta, { backgroundColor: colors.text }]}
                  >
                    <ThemedText type="smallBold" style={{ color: colors.background }}>
                      Tambah transaksi
                    </ThemedText>
                  </Pressable>
                </View>
              ) : (
                recentTransactions.map((tx, idx) => (
                  <TransactionRow
                    key={tx.id}
                    transaction={tx}
                    category={categoryMap[tx.category_id]}
                    showDivider={idx > 0}
                    onPress={() => router.push('/transactions')}
                  />
                ))
              )}
            </GlassCard>
          </View>
        </Animated.View>
      </ScrollView>

      {formVisible && (
        <TransactionFormModal
          visible={formVisible}
          editingTransaction={null}
          categories={categories}
          defaultType="expense"
          onClose={() => setFormVisible(false)}
          onSaved={() => loadDashboard(true)}
        />
      )}
    </ThemedView>
  );
}

function FeatureButton({ item }: { item: QuickFeatureItem }) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  return (
    <View style={styles.featureCell}>
      <Link href={item.href} asChild>
        <Pressable
          style={({ pressed }) => [
            styles.featureCard,
            {
              backgroundColor: scheme === 'dark' ? '#121214' : '#FFFFFF',
              borderColor: colors.border,
            },
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.featureTopRow}>
            <View style={[styles.featureIconBox, { backgroundColor: colors.text }]}>
              <SymbolView
                name={{
                  ios: item.iosIcon,
                  android: item.androidIcon as never,
                  web: item.androidIcon as never,
                }}
                size={18}
                tintColor={colors.background}
              />
            </View>
            <SymbolView
              name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
              size={14}
              tintColor={colors.textSecondary}
            />
          </View>

          <View style={styles.featureTextBlock}>
            <ThemedText numberOfLines={1} style={[styles.featureLabel, { color: colors.text }]}>
              {item.label}
            </ThemedText>
            <ThemedText
              numberOfLines={2}
              style={[styles.featureDesc, { color: colors.textSecondary }]}
            >
              {item.description}
            </ThemedText>
          </View>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: {
    paddingHorizontal: Spacing.three + 4,
    alignItems: 'center',
  },
  innerColumn: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.four,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  headerTextWrap: { flex: 1 },
  headerName: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.two + 4,
  },
  primaryAction: {
    flex: 1.6,
    minHeight: 50,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  primaryActionText: { fontSize: 15, fontWeight: '700' },
  secondaryActionWrap: {
    flex: 1,
  },
  secondaryAction: {
    flex: 1,
    minHeight: 50,
    borderRadius: Radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  secondaryActionText: { fontSize: 15, fontWeight: '600' },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
  section: { gap: Spacing.two + 2 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  skeletonList: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  emptyState: {
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  emptyDescription: {
    textAlign: 'center',
    maxWidth: 280,
  },
  emptyCta: {
    marginTop: Spacing.one,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 2,
    borderRadius: Radius.full,
  },
  featureRows: {
    gap: Spacing.two + 2,
  },
  featureRow: {
    flexDirection: 'row',
    gap: Spacing.two + 2,
  },
  featureCell: {
    flex: 1,
  },
  featureCard: {
    flex: 1,
    minHeight: 112,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'space-between',
    gap: Spacing.two + 2,
  },
  featureTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featureIconBox: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTextBlock: {
    gap: 3,
  },
  featureLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  featureDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
});

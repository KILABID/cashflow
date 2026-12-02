import { Link, useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { analyticsApi } from '@/features/analytics/api';
import { BalanceHeroCard } from '@/features/dashboard/components/balance-hero-card';
import type { DashboardResponse } from '@/shared/api/types';
import { ErrorBanner } from '@/shared/components/ui/error-banner';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { ThemedView } from '@/shared/components/ui/themed-view';
import {
  BottomTabInset,
  Colors,
  MaxContentWidth,
  Radius,
  Spacing,
} from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { formatIDR } from '@/shared/utils/format';

export default function AnalyticsDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await analyticsApi.dashboard();
      if (res.data) {
        setDashboard(res.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat dashboard');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  return (
    <ThemedView type="background" style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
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
        <Animated.View entering={FadeInDown.duration(300)} style={styles.inner}>
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={10}
              style={[styles.backBtn, { backgroundColor: colors.backgroundElement }]}
            >
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                size={18}
                tintColor={colors.text}
              />
            </Pressable>
            <View style={{ flex: 1 }}>
              <ThemedText style={[styles.title, { color: colors.text }]}>
                Dashboard agregat
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Ringkasan keuangan bulanan Anda
              </ThemedText>
            </View>
          </View>

          {Boolean(error) && (
            <ErrorBanner message={error ?? ''} onRetry={() => loadDashboard()} />
          )}

          <BalanceHeroCard
            periodLabel={dashboard?.current_month?.month ?? 'Bulan ini'}
            netBalance={dashboard?.current_month?.net ?? 0}
            totalIncome={dashboard?.current_month?.total_income ?? 0}
            totalExpense={dashboard?.current_month?.total_expense ?? 0}
            loading={loading && !dashboard}
          />

          {dashboard && (
            <>
              <View style={styles.metricsRow}>
                <GlassCard style={styles.metricCard}>
                  <ThemedText style={[styles.metricLabel, { color: colors.textSecondary }]}>
                    Budget aktif
                  </ThemedText>
                  <ThemedText style={[styles.metricValue, { color: colors.text }]}>
                    {dashboard.budgets?.count ?? 0}
                  </ThemedText>
                </GlassCard>

                <GlassCard style={styles.metricCard}>
                  <ThemedText style={[styles.metricLabel, { color: colors.textSecondary }]}>
                    Overbudget
                  </ThemedText>
                  <ThemedText
                    style={[
                      styles.metricValue,
                      {
                        color:
                          (dashboard.budgets?.overbudget_count ?? 0) > 0
                            ? colors.danger
                            : colors.success,
                      },
                    ]}
                  >
                    {dashboard.budgets?.overbudget_count ?? 0}
                  </ThemedText>
                </GlassCard>

                <GlassCard style={styles.metricCard}>
                  <ThemedText style={[styles.metricLabel, { color: colors.textSecondary }]}>
                    Tagihan
                  </ThemedText>
                  <ThemedText style={[styles.metricValue, { color: colors.warning }]}>
                    {dashboard.upcoming_recurring?.count ?? 0}
                  </ThemedText>
                </GlassCard>
              </View>

              {dashboard.prediction && (
                <GlassCard style={styles.predictionCard}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Prediksi pengeluaran ({dashboard.prediction.target_month || 'bulan depan'})
                  </ThemedText>
                  <ThemedText style={[styles.predictionValue, { color: colors.text }]}>
                    {formatIDR(dashboard.prediction.predicted_amount)}
                  </ThemedText>
                </GlassCard>
              )}
            </>
          )}

          <View style={styles.actionsCol}>
            <Link href="/analytics/chart" asChild>
              <Pressable
                style={StyleSheet.flatten([styles.actionBtn, { backgroundColor: colors.text }])}
              >
                <ThemedText type="smallBold" style={{ color: colors.background }}>
                  Lihat chart bulanan
                </ThemedText>
              </Pressable>
            </Link>
            <View style={styles.actionSplit}>
              <View style={styles.actionHalf}>
                <Link href="/budgets" asChild>
                  <Pressable
                    style={StyleSheet.flatten([
                      styles.actionBtn,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderWidth: 1,
                      },
                    ])}
                  >
                    <ThemedText type="smallBold" style={{ color: colors.text }}>
                      Lihat budget
                    </ThemedText>
                  </Pressable>
                </Link>
              </View>
              <View style={styles.actionHalf}>
                <Link href="/analytics/suggestions" asChild>
                  <Pressable
                    style={StyleSheet.flatten([
                      styles.actionBtn,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderWidth: 1,
                      },
                    ])}
                  >
                    <ThemedText type="smallBold" style={{ color: colors.text }}>
                      Rekomendasi
                    </ThemedText>
                  </Pressable>
                </Link>
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: Spacing.three + 4, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three + 2 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.5 },
  metricsRow: {
    flexDirection: 'row',
    gap: Spacing.two + 2,
  },
  metricCard: {
    flex: 1,
    gap: 4,
    padding: Spacing.three,
  },
  metricLabel: { fontSize: 12, fontWeight: '500' },
  metricValue: { fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  predictionCard: { gap: Spacing.one },
  predictionValue: { fontSize: 26, fontWeight: '700', fontVariant: ['tabular-nums'] },
  actionsCol: { gap: Spacing.two + 2 },
  actionSplit: { flexDirection: 'row', gap: Spacing.two + 2 },
  actionHalf: { flex: 1 },
  actionBtn: {
    minHeight: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
});

import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { analyticsApi } from '@/features/analytics/api';
import type { MonthlyChartResponse } from '@/shared/api/types';
import { ErrorBanner } from '@/shared/components/ui/error-banner';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { Skeleton } from '@/shared/components/ui/skeleton';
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

const MONTH_OPTIONS = [3, 6, 12, 24] as const;

export default function MonthlyChartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const [year, setYear] = useState(new Date().getFullYear());
  const [months, setMonths] = useState<number>(6);
  const [chartData, setChartData] = useState<MonthlyChartResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadChart = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const res = await analyticsApi.monthlyChart({ year, months });
        if (res.data) {
          setChartData(res.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat chart bulanan');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [year, months]
  );

  useFocusEffect(
    useCallback(() => {
      loadChart();
    }, [loadChart])
  );

  const points = chartData?.months ?? [];
  const breakdown = chartData?.category_breakdown ?? [];
  const maxBar = Math.max(
    ...points.map((p) => Math.max(p.income, p.expense)),
    1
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
            onRefresh={() => loadChart(true)}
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
                Chart bulanan
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Tren pemasukan dan pengeluaran
              </ThemedText>
            </View>
          </View>

          {Boolean(error) && <ErrorBanner message={error ?? ''} onRetry={() => loadChart()} />}

          <GlassCard style={styles.controlsCard}>
            <View style={styles.yearRow}>
              <ThemedText type="smallBold" style={{ color: colors.text }}>
                Tahun
              </ThemedText>
              <View
                style={[
                  styles.yearStepper,
                  { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                ]}
              >
                <Pressable
                  onPress={() => setYear((y) => Math.max(2000, y - 1))}
                  hitSlop={8}
                  style={styles.stepBtn}
                >
                  <SymbolView
                    name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                    size={16}
                    tintColor={colors.text}
                  />
                </Pressable>
                <ThemedText style={[styles.yearText, { color: colors.text }]}>{year}</ThemedText>
                <Pressable
                  onPress={() => setYear((y) => y + 1)}
                  hitSlop={8}
                  style={styles.stepBtn}
                >
                  <SymbolView
                    name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                    size={16}
                    tintColor={colors.text}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.monthsGroup}>
              <ThemedText type="smallBold" style={{ color: colors.text }}>
                Rentang bulan
              </ThemedText>
              <View style={styles.chipsRow}>
                {MONTH_OPTIONS.map((m) => {
                  const active = months === m;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => setMonths(m)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active ? colors.text : colors.backgroundElement,
                          borderColor: active ? colors.text : colors.border,
                        },
                      ]}
                    >
                      <ThemedText
                        style={[
                          styles.chipText,
                          { color: active ? colors.background : colors.text },
                        ]}
                      >
                        {m} bln
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </GlassCard>

          <View style={styles.section}>
            <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
              Ringkasan per bulan
            </ThemedText>

            <GlassCard noPadding>
              {loading && points.length === 0 ? (
                <View style={styles.skeletonList}>
                  <Skeleton height={56} />
                  <Skeleton height={56} />
                  <Skeleton height={56} />
                </View>
              ) : points.length === 0 ? (
                <View style={styles.emptyBox}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Belum ada data transaksi pada periode ini.
                  </ThemedText>
                </View>
              ) : (
                points.map((pt, idx) => {
                  const incPct = Math.max(4, Math.round((pt.income / maxBar) * 100));
                  const expPct = Math.max(4, Math.round((pt.expense / maxBar) * 100));
                  return (
                    <View
                      key={pt.month}
                      style={[
                        styles.pointRow,
                        idx > 0 && {
                          borderTopWidth: StyleSheet.hairlineWidth,
                          borderTopColor: colors.border,
                        },
                      ]}
                    >
                      <View style={styles.pointHeader}>
                        <ThemedText style={[styles.pointMonth, { color: colors.text }]}>
                          {pt.month}
                        </ThemedText>
                        <ThemedText
                          style={[
                            styles.pointNet,
                            { color: pt.net >= 0 ? colors.success : colors.danger },
                          ]}
                        >
                          Net: {formatIDR(pt.net, { showSign: true })}
                        </ThemedText>
                      </View>

                      <View style={styles.barGroup}>
                        <View style={styles.barLine}>
                          <ThemedText style={[styles.barLabel, { color: colors.textSecondary }]}>
                            Masuk
                          </ThemedText>
                          <View
                            style={[styles.barTrack, { backgroundColor: colors.backgroundElement }]}
                          >
                            <View
                              style={[
                                styles.barFill,
                                { width: `${incPct}%`, backgroundColor: colors.success },
                              ]}
                            />
                          </View>
                          <ThemedText style={[styles.barValue, { color: colors.text }]}>
                            {formatIDR(pt.income)}
                          </ThemedText>
                        </View>

                        <View style={styles.barLine}>
                          <ThemedText style={[styles.barLabel, { color: colors.textSecondary }]}>
                            Keluar
                          </ThemedText>
                          <View
                            style={[styles.barTrack, { backgroundColor: colors.backgroundElement }]}
                          >
                            <View
                              style={[
                                styles.barFill,
                                { width: `${expPct}%`, backgroundColor: colors.danger },
                              ]}
                            />
                          </View>
                          <ThemedText style={[styles.barValue, { color: colors.text }]}>
                            {formatIDR(pt.expense)}
                          </ThemedText>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </GlassCard>
          </View>

          {breakdown.length > 0 && (
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
                Breakdown pengeluaran ({chartData?.breakdown_month})
              </ThemedText>
              <GlassCard style={styles.breakdownList}>
                {breakdown.map((item, idx) => {
                  const pct = Math.max(4, Math.min(100, Math.round(item.percentage)));
                  return (
                    <View
                      key={item.category_id}
                      style={[
                        styles.breakdownItem,
                        idx > 0 && {
                          borderTopWidth: StyleSheet.hairlineWidth,
                          borderTopColor: colors.border,
                          paddingTop: Spacing.three,
                        },
                      ]}
                    >
                      <View style={styles.breakdownHeader}>
                        <ThemedText type="smallBold" style={{ color: colors.text }}>
                          {item.category_name} ({item.percentage.toFixed(0)}%)
                        </ThemedText>
                        <ThemedText style={[styles.tabular, { color: colors.text }]}>
                          {formatIDR(item.total)}
                        </ThemedText>
                      </View>
                      <View
                        style={[styles.barTrack, { backgroundColor: colors.backgroundElement }]}
                      >
                        <View
                          style={[
                            styles.barFill,
                            { width: `${pct}%`, backgroundColor: colors.text },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </GlassCard>
            </View>
          )}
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
  controlsCard: { gap: Spacing.three },
  yearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  yearStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.full,
    borderWidth: 1,
    paddingHorizontal: Spacing.one,
  },
  stepBtn: { padding: Spacing.two },
  yearText: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    minWidth: 48,
    textAlign: 'center',
  },
  monthsGroup: { gap: Spacing.two },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  section: { gap: Spacing.two + 2 },
  sectionTitle: { fontSize: 17, fontWeight: '700', letterSpacing: -0.2 },
  skeletonList: { padding: Spacing.three, gap: Spacing.three },
  emptyBox: { padding: Spacing.four, alignItems: 'center' },
  pointRow: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  pointHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pointMonth: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  pointNet: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  barGroup: { gap: 6 },
  barLine: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  barLabel: { width: 44, fontSize: 11, fontWeight: '500' },
  barTrack: {
    flex: 1,
    height: 7,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: Radius.full },
  barValue: {
    minWidth: 90,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  breakdownList: { gap: Spacing.three },
  breakdownItem: { gap: Spacing.two },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabular: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
});

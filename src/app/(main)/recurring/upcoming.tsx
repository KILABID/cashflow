import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { recurringApi, type RecurringTransaction } from '@/features/recurring/api';
import { formatScheduleLabel } from '@/features/recurring/components/recurring-row';
import { categoryApi } from '@/shared/api/client';
import type { Category } from '@/shared/api/types';
import { Badge } from '@/shared/components/ui/badge';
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
import { formatDateID, formatIDR } from '@/shared/utils/format';

const DAY_OPTIONS = [7, 30, 60, 90] as const;

export default function UpcomingRecurringScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const [days, setDays] = useState<number>(30);
  const [items, setItems] = useState<RecurringTransaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUpcoming = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const [upRes, catRes] = await Promise.all([
          recurringApi.upcoming({ days }),
          categoryApi.list(),
        ]);
        if (upRes.data) setItems(upRes.data);
        if (catRes.data) setCategories(catRes.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat tagihan mendatang');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [days]
  );

  useFocusEffect(
    useCallback(() => {
      loadUpcoming();
    }, [loadUpcoming])
  );

  const categoryMap = useMemo(() => {
    const map: Record<string, Category> = {};
    for (const c of categories) map[c.id] = c;
    return map;
  }, [categories]);

  const totalUpcomingExpense = useMemo(
    () => items.filter((i) => i.type === 'expense').reduce((acc, cur) => acc + cur.amount, 0),
    [items]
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
            onRefresh={() => loadUpcoming(true)}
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
                Tagihan Mendatang
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Jatuh tempo dalam {days} hari ke depan
              </ThemedText>
            </View>
          </View>

          <GlassCard variant="hero" style={styles.heroCard}>
            <ThemedText style={styles.heroLabel}>
              Estimasi pengeluaran ({days} hari)
            </ThemedText>
            <ThemedText style={styles.heroAmount}>{formatIDR(totalUpcomingExpense)}</ThemedText>
            <ThemedText style={styles.heroSub}>
              {items.length} jadwal aktif akan jatuh tempo
            </ThemedText>
          </GlassCard>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
          >
            {DAY_OPTIONS.map((d) => {
              const active = days === d;
              return (
                <Pressable
                  key={d}
                  onPress={() => setDays(d)}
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
                    {d} hari
                  </ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>

          {Boolean(error) && (
            <ErrorBanner message={error ?? ''} onRetry={() => loadUpcoming()} />
          )}

          <GlassCard noPadding>
            {loading && items.length === 0 ? (
              <View style={styles.skeletonList}>
                <Skeleton height={56} />
                <Skeleton height={56} />
              </View>
            ) : items.length === 0 ? (
              <View style={styles.emptyBox}>
                <ThemedText type="default" style={{ color: colors.text, fontWeight: '600' }}>
                  Tidak ada tagihan mendatang
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary" style={styles.emptySub}>
                  Tidak ada jadwal aktif yang jatuh tempo dalam {days} hari ke depan.
                </ThemedText>
              </View>
            ) : (
              items.map((item, idx) => {
                const cat = categoryMap[item.category_id];
                const title = item.merchant || item.description || cat?.name || 'Tagihan';
                const isIncome = item.type === 'income';
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => router.push(`/recurring/edit?id=${item.id}`)}
                    style={[
                      styles.row,
                      idx > 0 && {
                        borderTopWidth: StyleSheet.hairlineWidth,
                        borderTopColor: colors.border,
                      },
                    ]}
                  >
                    <View style={{ flex: 1, gap: 3 }}>
                      <View style={styles.rowTitleWrap}>
                        <ThemedText numberOfLines={1} style={[styles.rowTitle, { color: colors.text }]}>
                          {title}
                        </ThemedText>
                        <Badge label={formatDateID(item.next_run_at)} variant="neutral" />
                      </View>
                      <ThemedText style={[styles.rowMeta, { color: colors.textSecondary }]}>
                        {cat?.name ? `${cat.name} • ` : ''}
                        {formatScheduleLabel(item.frequency, item.interval_count)}
                      </ThemedText>
                    </View>
                    <ThemedText
                      style={[
                        styles.rowAmount,
                        { color: isIncome ? colors.success : colors.text },
                      ]}
                    >
                      {formatIDR(item.amount, { type: item.type })}
                    </ThemedText>
                  </Pressable>
                );
              })
            )}
          </GlassCard>
        </Animated.View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: Spacing.three + 4, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three + 2 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.5 },
  heroCard: { gap: Spacing.one },
  heroLabel: { color: 'rgba(255, 255, 255, 0.72)', fontSize: 13, fontWeight: '500' },
  heroAmount: {
    color: '#FFFFFF',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  heroSub: { color: 'rgba(255, 255, 255, 0.65)', fontSize: 12, marginTop: 2 },
  chipsScroll: { gap: Spacing.two, alignItems: 'center' },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  skeletonList: { padding: Spacing.three, gap: Spacing.three },
  emptyBox: { padding: Spacing.four, alignItems: 'center', gap: Spacing.two },
  emptySub: { textAlign: 'center', maxWidth: 260 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  rowTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  rowTitle: { fontSize: 15, fontWeight: '600', flexShrink: 1 },
  rowMeta: { fontSize: 12 },
  rowAmount: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
});

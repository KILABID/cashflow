import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { analyticsApi } from '@/features/analytics/api';
import { getCurrentMonthYM } from '@/features/budget/hooks/use-budget-data';
import type { SuggestionItem } from '@/shared/api/types';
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
import { formatIDR } from '@/shared/utils/format';

const SEVERITY_LABEL: Record<string, string> = {
  high: 'Prioritas tinggi',
  medium: 'Perlu perhatian',
  low: 'Info',
};

function shiftMonth(ym: string, delta: number): string {
  const [yStr, mStr] = ym.split('-');
  const d = new Date(parseInt(yStr, 10), parseInt(mStr, 10) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function SuggestionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const [month, setMonth] = useState(getCurrentMonthYM());
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSuggestions = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const res = await analyticsApi.suggestions({ month });
        if (res.data) {
          setSuggestions(res.data.suggestions ?? []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat rekomendasi');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [month]
  );

  useFocusEffect(
    useCallback(() => {
      loadSuggestions();
    }, [loadSuggestions])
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
            onRefresh={() => loadSuggestions(true)}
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
                Rekomendasi hemat
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Pos pengeluaran yang dapat dievaluasi
              </ThemedText>
            </View>
          </View>

          <View
            style={[
              styles.monthBar,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}
          >
            <Pressable
              onPress={() => setMonth((m) => shiftMonth(m, -1))}
              hitSlop={10}
              style={styles.monthStepBtn}
            >
              <SymbolView
                name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                size={18}
                tintColor={colors.text}
              />
            </Pressable>
            <Pressable onPress={() => setMonth(getCurrentMonthYM())}>
              <ThemedText style={[styles.monthLabel, { color: colors.text }]}>{month}</ThemedText>
            </Pressable>
            <Pressable
              onPress={() => setMonth((m) => shiftMonth(m, 1))}
              hitSlop={10}
              style={styles.monthStepBtn}
            >
              <SymbolView
                name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                size={18}
                tintColor={colors.text}
              />
            </Pressable>
          </View>

          {Boolean(error) && (
            <ErrorBanner message={error ?? ''} onRetry={() => loadSuggestions()} />
          )}

          {loading && suggestions.length === 0 ? (
            <GlassCard style={styles.skeletonList}>
              <Skeleton height={72} />
              <Skeleton height={72} />
            </GlassCard>
          ) : suggestions.length === 0 ? (
            <GlassCard>
              <View style={styles.emptyState}>
                <ThemedText type="default" style={{ color: colors.text, fontWeight: '600' }}>
                  Tidak ada rekomendasi
                </ThemedText>
                <ThemedText
                  type="small"
                  themeColor="textSecondary"
                  style={styles.emptySubtitle}
                >
                  Pengeluaran Anda masih dalam batas wajar untuk periode {month}.
                </ThemedText>
              </View>
            </GlassCard>
          ) : (
            suggestions.map((item, idx) => (
              <GlassCard key={`${item.rule}-${item.category_id ?? idx}`} style={styles.suggestionCard}>
                <View style={styles.suggestionTop}>
                  <ThemedText style={[styles.categoryName, { color: colors.text }]}>
                    {item.category_name || 'Pengeluaran umum'}
                  </ThemedText>
                  <Badge
                    label={SEVERITY_LABEL[item.severity] ?? item.severity}
                    variant={item.severity === 'high' ? 'expense' : 'neutral'}
                  />
                </View>

                <ThemedText type="small" style={[styles.reason, { color: colors.text }]}>
                  {item.reason}
                </ThemedText>

                {item.potential_saving > 0 && (
                  <View
                    style={[
                      styles.savingBox,
                      { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                    ]}
                  >
                    <ThemedText type="small" themeColor="textSecondary">
                      Potensi penghematan
                    </ThemedText>
                    <ThemedText style={[styles.savingAmount, { color: colors.success }]}>
                      {formatIDR(item.potential_saving)}
                    </ThemedText>
                  </View>
                )}
              </GlassCard>
            ))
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
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.full,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    minHeight: 44,
  },
  monthStepBtn: { padding: Spacing.two },
  monthLabel: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  skeletonList: { gap: Spacing.three },
  emptyState: { padding: Spacing.three, alignItems: 'center', gap: Spacing.two },
  emptySubtitle: { textAlign: 'center', maxWidth: 260 },
  suggestionCard: { gap: Spacing.two },
  suggestionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  categoryName: { fontSize: 16, fontWeight: '700', flex: 1 },
  reason: { lineHeight: 20 },
  savingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginTop: Spacing.one,
  },
  savingAmount: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
});

import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { analyticsApi } from '@/features/analytics/api';
import type { PredictionResponse } from '@/shared/api/types';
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

const CONFIDENCE_LABEL: Record<string, string> = {
  high: 'Tinggi',
  medium: 'Sedang',
  low: 'Rendah',
};

const METHOD_LABEL: Record<string, string> = {
  wma: 'Weighted Moving Average',
  regression: 'Linear Regression',
  seasonality: 'Musiman (Seasonality)',
  wma_regression: 'WMA + Linear Regression',
  wma_regression_seasonal: 'WMA + Regression + Musiman',
  simple_average: 'Rata-rata Sederhana',
  cold_start: 'Data Awal (Cold Start)',
};

export default function PredictionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPrediction = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await analyticsApi.prediction();
      if (res.data) {
        setPrediction(res.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat prediksi');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPrediction();
    }, [loadPrediction])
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
            onRefresh={() => loadPrediction(true)}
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
                Prediksi pengeluaran
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Perkiraan pengeluaran bulan depan
              </ThemedText>
            </View>
          </View>

          {Boolean(error) && (
            <ErrorBanner message={error ?? ''} onRetry={() => loadPrediction()} />
          )}

          <GlassCard variant="hero" style={styles.heroCard}>
            <View style={styles.heroTop}>
              <ThemedText style={styles.heroLabel}>
                {prediction?.target_month
                  ? `Estimasi ${prediction.target_month}`
                  : 'Estimasi bulan berikutnya'}
              </ThemedText>
              {prediction && (
                <Badge
                  label={`Akurasi ${CONFIDENCE_LABEL[prediction.confidence] ?? prediction.confidence}`}
                  variant="inverted"
                />
              )}
            </View>
            {loading && !prediction ? (
              <Skeleton width={200} height={38} style={{ marginTop: Spacing.two }} />
            ) : (
              <ThemedText style={styles.heroAmount}>
                {formatIDR(prediction?.predicted_amount ?? 0)}
              </ThemedText>
            )}
          </GlassCard>

          {prediction && (
            <GlassCard noPadding>
              <View style={styles.kvRow}>
                <ThemedText type="small" themeColor="textSecondary">
                  Metode perhitungan
                </ThemedText>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  {METHOD_LABEL[prediction.method] ?? prediction.method}
                </ThemedText>
              </View>
              <View style={[styles.kvRow, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
                <ThemedText type="small" themeColor="textSecondary">
                  Basis data historis
                </ThemedText>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  {prediction.based_on_months} bulan
                </ThemedText>
              </View>
              <View style={[styles.kvRow, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
                <ThemedText type="small" themeColor="textSecondary">
                  Tingkat keyakinan
                </ThemedText>
                <ThemedText
                  type="smallBold"
                  style={{
                    color:
                      prediction.confidence === 'high'
                        ? colors.success
                        : prediction.confidence === 'medium'
                          ? colors.warning
                          : colors.danger,
                  }}
                >
                  {CONFIDENCE_LABEL[prediction.confidence] ?? prediction.confidence}
                </ThemedText>
              </View>
            </GlassCard>
          )}

          {prediction?.confidence === 'low' && (
            <GlassCard variant="subtle">
              <ThemedText type="small" themeColor="textSecondary" style={styles.coldStartText}>
                Data historis masih terbatas. Hasil prediksi bersifat estimasi awal dan akan semakin
                akurat seiring bertambahnya catatan transaksi bulanan.
              </ThemedText>
            </GlassCard>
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
  heroCard: { gap: Spacing.two },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  heroLabel: { color: 'rgba(255, 255, 255, 0.72)', fontSize: 13, fontWeight: '500' },
  heroAmount: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  coldStartText: { lineHeight: 20 },
});

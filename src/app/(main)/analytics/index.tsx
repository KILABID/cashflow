import { Link, useRouter, type Href } from 'expo-router';
import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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

interface AnalyticsOptionItem {
  iosIcon: SFSymbol;
  androidIcon: string;
  label: string;
  description: string;
  href: Href;
}

const ANALYTICS_OPTIONS: readonly AnalyticsOptionItem[] = [
  {
    iosIcon: 'chart.bar.fill',
    androidIcon: 'bar_chart',
    label: 'Chart bulanan',
    description: 'Tren pemasukan, pengeluaran, dan saldo bersih per bulan',
    href: '/analytics/chart',
  },
  {
    iosIcon: 'chart.line.uptrend.xyaxis',
    androidIcon: 'trending_up',
    label: 'Prediksi pengeluaran',
    description: 'Perkiraan pengeluaran bulan depan berdasarkan data historis',
    href: '/analytics/prediction',
  },
  {
    iosIcon: 'lightbulb.fill',
    androidIcon: 'lightbulb',
    label: 'Rekomendasi hemat',
    description: 'Saran pos pengeluaran yang dapat dievaluasi',
    href: '/analytics/suggestions',
  },
  {
    iosIcon: 'square.grid.2x2.fill',
    androidIcon: 'dashboard',
    label: 'Dashboard agregat',
    description: 'Ringkasan gabungan budget, tagihan, dan prediksi',
    href: '/analytics/dashboard',
  },
];

export default function AnalyticsIndexScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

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
      >
        <Animated.View entering={FadeInDown.duration(300)} style={styles.inner}>
          <View style={styles.header}>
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
              <ThemedText style={[styles.title, { color: colors.text }]}>Analitik</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Insight dan laporan keuangan Anda
              </ThemedText>
            </View>
          </View>

          <View style={styles.optionList}>
            {ANALYTICS_OPTIONS.map((opt) => (
              <Link key={opt.label} href={opt.href} asChild>
                <Pressable
                  style={({ pressed }) => [
                    styles.optionCard,
                    {
                      backgroundColor: scheme === 'dark' ? '#121214' : '#FFFFFF',
                      borderColor: colors.border,
                    },
                    pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] },
                  ]}
                >
                  <View style={[styles.optionIcon, { backgroundColor: colors.text }]}>
                    <SymbolView
                      name={{
                        ios: opt.iosIcon,
                        android: opt.androidIcon as never,
                        web: opt.androidIcon as never,
                      }}
                      size={20}
                      tintColor={colors.background}
                    />
                  </View>
                  <View style={styles.optionInfo}>
                    <ThemedText style={[styles.optionLabel, { color: colors.text }]}>
                      {opt.label}
                    </ThemedText>
                    <ThemedText
                      type="small"
                      themeColor="textSecondary"
                      style={styles.optionDesc}
                    >
                      {opt.description}
                    </ThemedText>
                  </View>
                  <SymbolView
                    name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                    size={16}
                    tintColor={colors.textSecondary}
                  />
                </Pressable>
              </Link>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: Spacing.three + 4, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.four },
  header: {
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
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.5 },
  optionList: {
    gap: Spacing.three,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three + 2,
    borderRadius: Radius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    gap: Spacing.three,
    minHeight: 76,
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionInfo: {
    flex: 1,
    gap: 4,
  },
  optionLabel: { fontSize: 16, fontWeight: '700' },
  optionDesc: { fontSize: 13, lineHeight: 18 },
});

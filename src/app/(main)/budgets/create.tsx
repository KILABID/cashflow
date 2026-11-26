import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { budgetApi } from '@/features/budget/api';
import { getCurrentMonthYM } from '@/features/budget/hooks/use-budget-data';
import { ApiErrorClass, categoryApi } from '@/shared/api/client';
import type { Category } from '@/shared/api/types';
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

export default function CreateBudgetScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [periodMonth, setPeriodMonth] = useState(getCurrentMonthYM());
  const [amountText, setAmountText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    categoryApi
      .list()
      .then((res) => {
        if (active && res.data) {
          setCategories(res.data.filter((c) => c.type === 'expense'));
        }
      })
      .catch(() => {
        // ignore category fetch failure
      });
    return () => {
      active = false;
    };
  }, []);

  const parsedAmount = useMemo(() => {
    const digits = amountText.replace(/[^0-9]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }, [amountText]);

  const handleSubmit = async () => {
    setError(null);
    const trimmedPeriod = periodMonth.trim();
    if (!/^\d{4}-\d{2}(-\d{2})?$/.test(trimmedPeriod)) {
      setError('Format periode bulan harus YYYY-MM (contoh: 2026-11)');
      return;
    }
    if (parsedAmount <= 0) {
      setError('Nominal budget harus lebih besar dari Rp 0');
      return;
    }

    setLoading(true);
    try {
      await budgetApi.create({
        category_id: selectedCategoryId || null,
        period_month: trimmedPeriod,
        amount: parsedAmount,
      });
      router.replace('/budgets');
    } catch (err) {
      if (err instanceof ApiErrorClass && (err.status === 409 || err.code === 'CONFLICT')) {
        setError('Budget untuk kategori dan bulan tersebut sudah ada.');
      } else if (err instanceof ApiErrorClass) {
        setError(err.details?.[0]?.message || err.message || 'Gagal membuat budget');
      } else {
        setError(err instanceof Error ? err.message : 'Gagal membuat budget');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView type="background" style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.screen}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: insets.top + Spacing.three,
              paddingBottom: insets.bottom + BottomTabInset + Spacing.four,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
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
                <ThemedText style={[styles.title, { color: colors.text }]}>Buat Budget</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Tetapkan batas pengeluaran bulanan
                </ThemedText>
              </View>
            </View>

            {Boolean(error) && <ErrorBanner message={error ?? ''} />}

            <GlassCard style={styles.formCard}>
              <View style={styles.formGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Kategori pengeluaran (opsional)
                </ThemedText>
                <View style={styles.chipRow}>
                  <Pressable
                    onPress={() => setSelectedCategoryId(null)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor:
                          selectedCategoryId === null ? colors.text : colors.backgroundElement,
                        borderColor:
                          selectedCategoryId === null ? colors.text : colors.border,
                      },
                    ]}
                  >
                    <ThemedText
                      style={[
                        styles.chipText,
                        { color: selectedCategoryId === null ? colors.background : colors.text },
                      ]}
                    >
                      Total bulanan
                    </ThemedText>
                  </Pressable>

                  {categories.map((cat) => {
                    const selected = selectedCategoryId === cat.id;
                    return (
                      <Pressable
                        key={cat.id}
                        onPress={() => setSelectedCategoryId(cat.id)}
                        style={[
                          styles.chip,
                          {
                            backgroundColor: selected ? colors.text : colors.backgroundElement,
                            borderColor: selected ? colors.text : colors.border,
                          },
                        ]}
                      >
                        <ThemedText
                          style={[
                            styles.chipText,
                            { color: selected ? colors.background : colors.text },
                          ]}
                        >
                          {cat.name}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.formGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Periode Bulan (YYYY-MM)
                </ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.backgroundElement,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="2026-11"
                  placeholderTextColor={colors.textSecondary}
                  value={periodMonth}
                  onChangeText={setPeriodMonth}
                  maxLength={10}
                />
              </View>

              <View style={styles.formGroup}>
                <View style={styles.labelRow}>
                  <ThemedText type="smallBold" style={{ color: colors.text }}>
                    Nominal (Rp)
                  </ThemedText>
                  <ThemedText style={[styles.previewAmount, { color: colors.text }]}>
                    {formatIDR(parsedAmount)}
                  </ThemedText>
                </View>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.backgroundElement,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Contoh: 1500000"
                  placeholderTextColor={colors.textSecondary}
                  value={amountText}
                  onChangeText={(text) => setAmountText(text.replace(/[^0-9]/g, ''))}
                  keyboardType="numeric"
                  autoComplete="off"
                />
              </View>
            </GlassCard>

            <Pressable
              onPress={handleSubmit}
              disabled={loading}
              style={[
                styles.submitButton,
                { backgroundColor: colors.text, opacity: loading ? 0.6 : 1 },
              ]}
            >
              <ThemedText type="smallBold" style={[styles.buttonText, { color: colors.background }]}>
                {loading ? 'Menyimpan…' : 'Simpan Budget'}
              </ThemedText>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: Spacing.three + 4, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.four },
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
  formCard: { gap: Spacing.three },
  formGroup: { gap: Spacing.two },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewAmount: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    paddingHorizontal: Spacing.three - 2,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 15,
    minHeight: 48,
    fontVariant: ['tabular-nums'],
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    minHeight: 50,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
  },
  buttonText: { fontSize: 15, fontWeight: '700' },
});

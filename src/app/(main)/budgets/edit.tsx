import { useLocalSearchParams, useRouter } from 'expo-router';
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

import { budgetApi, type Budget } from '@/features/budget/api';
import { ApiErrorClass } from '@/shared/api/client';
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

export default function EditBudgetScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const [budget, setBudget] = useState<Budget | null>(null);
  const [amountText, setAmountText] = useState('');
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(id ? null : 'ID budget tidak ditemukan');

  useEffect(() => {
    if (!id) return;

    let active = true;
    budgetApi
      .get(id)
      .then((res) => {
        if (active && res.data) {
          setBudget(res.data);
          setAmountText(String(res.data.amount));
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Gagal memuat data budget');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const parsedAmount = useMemo(() => {
    const digits = amountText.replace(/[^0-9]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }, [amountText]);

  const handleSubmit = async () => {
    if (!budget) return;
    setError(null);
    if (parsedAmount <= 0) {
      setError('Nominal harus lebih besar dari Rp 0');
      return;
    }

    setSaving(true);
    try {
      await budgetApi.update(budget.id, { amount: parsedAmount });
      router.replace('/budgets');
    } catch (err) {
      if (err instanceof ApiErrorClass) {
        setError(err.details?.[0]?.message || err.message || 'Gagal memperbarui budget');
      } else {
        setError(err instanceof Error ? err.message : 'Gagal memperbarui budget');
      }
    } finally {
      setSaving(false);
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
                <ThemedText style={[styles.title, { color: colors.text }]}>Edit Budget</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {budget ? `Periode ${budget.period_month}` : 'Ubah nominal batas budget'}
                </ThemedText>
              </View>
            </View>

            {Boolean(error) && <ErrorBanner message={error ?? ''} />}

            {loading ? (
              <GlassCard style={styles.formCard}>
                <Skeleton height={20} width={140} />
                <Skeleton height={48} />
              </GlassCard>
            ) : budget ? (
              <>
                <GlassCard style={styles.formCard}>
                  <View style={styles.formGroup}>
                    <View style={styles.labelRow}>
                      <ThemedText type="smallBold" style={{ color: colors.text }}>
                        Nominal Baru (Rp)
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
                      placeholder="Masukkan nominal baru"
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
                  disabled={saving}
                  style={[
                    styles.submitButton,
                    { backgroundColor: colors.text, opacity: saving ? 0.6 : 1 },
                  ]}
                >
                  <ThemedText
                    type="smallBold"
                    style={[styles.buttonText, { color: colors.background }]}
                  >
                    {saving ? 'Menyimpan…' : 'Simpan Perubahan'}
                  </ThemedText>
                </Pressable>
              </>
            ) : null}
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

import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  recurringApi,
  type RecurringCreateInput,
  type RecurringFrequency,
  type RecurringTransaction,
} from '@/features/recurring/api';
import { ApiErrorClass, categoryApi } from '@/shared/api/client';
import type { Category, PaymentMethod, TransactionType } from '@/shared/api/types';
import { DatePickerField } from '@/shared/components/ui/date-picker-field';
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
import { formatIDR, getTodayISO } from '@/shared/utils/format';

const FREQUENCIES: { key: RecurringFrequency; label: string }[] = [
  { key: 'daily', label: 'Harian' },
  { key: 'weekly', label: 'Mingguan' },
  { key: 'monthly', label: 'Bulanan' },
  { key: 'yearly', label: 'Tahunan' },
];

const PAYMENT_METHODS: { key: PaymentMethod; label: string }[] = [
  { key: 'cash', label: 'Tunai' },
  { key: 'e_wallet', label: 'E-Wallet' },
  { key: 'bank_transfer', label: 'Transfer Bank' },
  { key: 'debit_card', label: 'Kartu Debit' },
  { key: 'credit_card', label: 'Kartu Kredit' },
  { key: 'other', label: 'Lainnya' },
];

interface RecurringFormProps {
  initialItem?: RecurringTransaction | null;
}

export function RecurringForm({ initialItem }: RecurringFormProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const isEditing = Boolean(initialItem);

  const [categories, setCategories] = useState<Category[]>([]);
  const [type, setType] = useState<TransactionType>(initialItem?.type ?? 'expense');
  const [categoryId, setCategoryId] = useState<string>(initialItem?.category_id ?? '');
  const [amountText, setAmountText] = useState<string>(
    initialItem ? String(initialItem.amount) : ''
  );
  const [frequency, setFrequency] = useState<RecurringFrequency>(
    initialItem?.frequency ?? 'monthly'
  );
  const [intervalText, setIntervalText] = useState<string>(
    initialItem ? String(initialItem.interval_count) : '1'
  );
  const [startDate, setStartDate] = useState<string>(
    initialItem ? initialItem.start_date.split('T')[0] : getTodayISO()
  );
  const [hasEndDate, setHasEndDate] = useState<boolean>(Boolean(initialItem?.end_date));
  const [endDate, setEndDate] = useState<string>(
    initialItem?.end_date ? initialItem.end_date.split('T')[0] : getTodayISO()
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    (initialItem?.payment_method as PaymentMethod) || 'bank_transfer'
  );
  const [merchant, setMerchant] = useState<string>(initialItem?.merchant ?? '');
  const [description, setDescription] = useState<string>(initialItem?.description ?? '');
  const [autoCreate, setAutoCreate] = useState<boolean>(initialItem?.auto_create ?? true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    categoryApi
      .list()
      .then((res) => {
        if (!active || !res.data) return;
        setCategories(res.data);
        if (!categoryId) {
          const firstMatch = res.data.find((c) => c.type === type);
          if (firstMatch) setCategoryId(firstMatch.id);
        }
      })
      .catch(() => {
        // ignore category fetch failure
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  const parsedAmount = useMemo(() => {
    const digits = amountText.replace(/[^0-9]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }, [amountText]);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const matching = categories.filter((c) => c.type === nextType);
    if (!matching.some((c) => c.id === categoryId)) {
      setCategoryId(matching[0]?.id ?? '');
    }
  };

  const handleSubmit = async () => {
    setError(null);
    if (parsedAmount <= 0) {
      setError('Nominal harus lebih besar dari Rp 0');
      return;
    }
    if (!categoryId) {
      setError('Pilih kategori terlebih dahulu');
      return;
    }
    const selectedCategory = categories.find((c) => c.id === categoryId);
    if (selectedCategory && selectedCategory.type !== type) {
      setError('Tipe kategori harus sama dengan tipe transaksi berulang');
      return;
    }

    const intervalCount = parseInt(intervalText, 10);
    if (!intervalCount || intervalCount < 1 || intervalCount > 365) {
      setError('Interval harus antara 1 sampai 365');
      return;
    }
    if (hasEndDate && endDate < startDate) {
      setError('Tanggal berakhir harus sama atau setelah tanggal mulai');
      return;
    }

    setSubmitting(true);
    try {
      const payload: RecurringCreateInput = {
        category_id: categoryId,
        type,
        amount: parsedAmount,
        frequency,
        interval_count: intervalCount,
        start_date: startDate,
        end_date: hasEndDate ? endDate : null,
        payment_method: paymentMethod,
        merchant: merchant.trim() || undefined,
        description: description.trim() || undefined,
        auto_create: autoCreate,
      };

      if (initialItem) {
        await recurringApi.update(initialItem.id, payload);
      } else {
        await recurringApi.create(payload);
      }
      router.replace('/recurring');
    } catch (err) {
      if (err instanceof ApiErrorClass) {
        setError(err.details?.[0]?.message || err.message || 'Gagal menyimpan jadwal');
      } else {
        setError(err instanceof Error ? err.message : 'Gagal menyimpan jadwal');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = [
    styles.input,
    {
      color: colors.text,
      backgroundColor: colors.backgroundElement,
      borderColor: colors.border,
    },
  ];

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
                <ThemedText style={[styles.title, { color: colors.text }]}>
                  {isEditing ? 'Ubah Jadwal Berulang' : 'Buat Jadwal Berulang'}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Langganan, cicilan, atau pemasukan rutin
                </ThemedText>
              </View>
            </View>

            {Boolean(error) && <ErrorBanner message={error ?? ''} />}

            <GlassCard style={styles.formCard}>
              {/* Tipe */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Jenis transaksi
                </ThemedText>
                <View
                  style={[
                    styles.toggleBar,
                    { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                  ]}
                >
                  {(['expense', 'income'] as const).map((t) => {
                    const active = type === t;
                    return (
                      <Pressable
                        key={t}
                        onPress={() => handleTypeChange(t)}
                        style={[styles.toggleBtn, active && { backgroundColor: colors.text }]}
                      >
                        <ThemedText
                          style={[
                            styles.toggleText,
                            { color: active ? colors.background : colors.textSecondary },
                          ]}
                        >
                          {t === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Nominal */}
              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <ThemedText type="smallBold" style={{ color: colors.text }}>
                    Nominal (Rp)
                  </ThemedText>
                  <ThemedText style={[styles.previewAmount, { color: colors.text }]}>
                    {formatIDR(parsedAmount)}
                  </ThemedText>
                </View>
                <TextInput
                  style={inputStyle}
                  placeholder="Contoh: 186000"
                  placeholderTextColor={colors.textSecondary}
                  value={amountText}
                  onChangeText={(text) => setAmountText(text.replace(/[^0-9]/g, ''))}
                  keyboardType="numeric"
                />
              </View>

              {/* Kategori */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Kategori
                </ThemedText>
                <View style={styles.chipRow}>
                  {filteredCategories.map((cat) => {
                    const selected = cat.id === categoryId;
                    return (
                      <Pressable
                        key={cat.id}
                        onPress={() => setCategoryId(cat.id)}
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

              {/* Frekuensi & Interval */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Frekuensi
                </ThemedText>
                <View style={styles.chipRow}>
                  {FREQUENCIES.map((f) => {
                    const selected = frequency === f.key;
                    return (
                      <Pressable
                        key={f.key}
                        onPress={() => setFrequency(f.key)}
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
                          {f.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Interval (1–365)
                </ThemedText>
                <TextInput
                  style={inputStyle}
                  placeholder="1"
                  placeholderTextColor={colors.textSecondary}
                  value={intervalText}
                  onChangeText={(text) => setIntervalText(text.replace(/[^0-9]/g, ''))}
                  keyboardType="numeric"
                  maxLength={3}
                />
              </View>

              {/* Tanggal Mulai & Berakhir */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Tanggal mulai
                </ThemedText>
                <DatePickerField value={startDate} onChange={setStartDate} />
              </View>

              <View style={styles.switchRow}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Tetapkan tanggal berakhir
                </ThemedText>
                <Switch
                  value={hasEndDate}
                  onValueChange={setHasEndDate}
                  trackColor={{ false: colors.border, true: colors.text }}
                  thumbColor={colors.background}
                />
              </View>

              {hasEndDate && (
                <View style={styles.fieldGroup}>
                  <ThemedText type="smallBold" style={{ color: colors.text }}>
                    Tanggal berakhir
                  </ThemedText>
                  <DatePickerField value={endDate} onChange={setEndDate} />
                </View>
              )}

              {/* Metode Pembayaran */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Metode pembayaran
                </ThemedText>
                <View style={styles.chipRow}>
                  {PAYMENT_METHODS.map((pm) => {
                    const selected = paymentMethod === pm.key;
                    return (
                      <Pressable
                        key={pm.key}
                        onPress={() => setPaymentMethod(pm.key)}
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
                          {pm.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Merchant & Catatan */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Merchant / Layanan (opsional)
                </ThemedText>
                <TextInput
                  style={inputStyle}
                  placeholder="Contoh: Netflix, PLN, Indihome"
                  placeholderTextColor={colors.textSecondary}
                  value={merchant}
                  onChangeText={setMerchant}
                  maxLength={80}
                />
              </View>

              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Catatan (opsional)
                </ThemedText>
                <TextInput
                  style={inputStyle}
                  placeholder="Contoh: Langganan bulanan"
                  placeholderTextColor={colors.textSecondary}
                  value={description}
                  onChangeText={setDescription}
                  maxLength={200}
                />
              </View>

              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <ThemedText type="smallBold" style={{ color: colors.text }}>
                    Catat otomatis saat jatuh tempo
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Sistem membuat transaksi otomatis sesuai jadwal
                  </ThemedText>
                </View>
                <Switch
                  value={autoCreate}
                  onValueChange={setAutoCreate}
                  trackColor={{ false: colors.border, true: colors.text }}
                  thumbColor={colors.background}
                />
              </View>
            </GlassCard>

            <Pressable
              onPress={handleSubmit}
              disabled={submitting}
              style={[
                styles.submitButton,
                { backgroundColor: colors.text, opacity: submitting ? 0.6 : 1 },
              ]}
            >
              <ThemedText type="smallBold" style={[styles.buttonText, { color: colors.background }]}>
                {submitting
                  ? 'Menyimpan…'
                  : isEditing
                    ? 'Simpan Perubahan'
                    : 'Simpan Jadwal'}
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
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.5 },
  formCard: { gap: Spacing.three },
  fieldGroup: { gap: Spacing.two },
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
  toggleBar: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  toggleBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleText: { fontSize: 13, fontWeight: '600' },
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
  chipText: { fontSize: 13, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 15,
    minHeight: 48,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
  },
  buttonText: { fontSize: 15, fontWeight: '700' },
});

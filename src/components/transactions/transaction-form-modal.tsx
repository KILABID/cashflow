import { SymbolView } from 'expo-symbols';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ApiErrorClass, transactionApi } from '@/api/client';
import type { Category, PaymentMethod, Transaction, TransactionType } from '@/api/types';
import { ThemedText } from '@/components/themed-text';
import { GlassCard } from '@/components/ui/glass-card';
import { Colors, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatIDR, getDaysAgoISO, getTodayISO } from '@/utils/format';

const PAYMENT_METHODS: { key: PaymentMethod; label: string }[] = [
  { key: 'cash', label: 'Tunai' },
  { key: 'e_wallet', label: 'E-Wallet' },
  { key: 'bank_transfer', label: 'Transfer Bank' },
  { key: 'debit_card', label: 'Kartu Debit' },
  { key: 'credit_card', label: 'Kartu Kredit' },
  { key: 'other', label: 'Lainnya' },
];

const QUICK_AMOUNTS = [
  { label: '+25rb', value: 25000 },
  { label: '+50rb', value: 50000 },
  { label: '+100rb', value: 100000 },
  { label: '+500rb', value: 500000 },
];

type TransactionFormModalProps = {
  visible: boolean;
  editingTransaction: Transaction | null;
  categories: Category[];
  defaultType?: TransactionType;
  onClose: () => void;
  onSaved: () => void;
};

export function TransactionFormModal({
  visible,
  editingTransaction,
  categories,
  defaultType = 'expense',
  onClose,
  onSaved,
}: TransactionFormModalProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const initialType: TransactionType = editingTransaction?.type ?? defaultType;
  const initialMatchingCats = categories.filter((c) => c.type === initialType);

  const [type, setType] = useState<TransactionType>(initialType);
  const [categoryId, setCategoryId] = useState<string>(
    editingTransaction?.category_id ?? initialMatchingCats[0]?.id ?? ''
  );
  const [amountText, setAmountText] = useState<string>(
    editingTransaction ? String(editingTransaction.amount) : ''
  );
  const [occurredAt, setOccurredAt] = useState<string>(
    editingTransaction ? editingTransaction.occurred_at.split('T')[0] : getTodayISO()
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    (editingTransaction?.payment_method as PaymentMethod) || 'cash'
  );
  const [merchant, setMerchant] = useState<string>(editingTransaction?.merchant ?? '');
  const [description, setDescription] = useState<string>(editingTransaction?.description ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(editingTransaction);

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

  const handleQuickAddAmount = (increment: number) => {
    setAmountText(String(parsedAmount + increment));
  };

  const handleSave = async () => {
    setError('');

    if (parsedAmount <= 0) {
      setError('Nominal transaksi harus lebih dari Rp 0');
      return;
    }
    if (!categoryId) {
      setError('Pilih kategori terlebih dahulu');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(occurredAt.trim())) {
      setError('Format tanggal harus YYYY-MM-DD (contoh: 2026-11-25)');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        type,
        category_id: categoryId,
        amount: parsedAmount,
        occurred_at: occurredAt.trim(),
        payment_method: paymentMethod,
        merchant: merchant.trim() || undefined,
        description: description.trim() || undefined,
      };

      if (editingTransaction) {
        await transactionApi.update(editingTransaction.id, payload);
      } else {
        await transactionApi.create(payload);
      }

      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiErrorClass) {
        setError(err.details?.[0]?.message || err.message || 'Gagal menyimpan transaksi');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Terjadi kesalahan saat menyimpan transaksi');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}
      >
        <Pressable style={styles.backdropDismiss} onPress={onClose} />
        <View style={styles.sheetWrap}>
          <GlassCard style={styles.sheetCard} noPadding>
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
              <ThemedText style={[styles.sheetTitle, { color: colors.text }]}>
                {isEditing ? 'Ubah transaksi' : 'Catat transaksi'}
              </ThemedText>
              <Pressable onPress={onClose} hitSlop={12}>
                <SymbolView
                  name={{ ios: 'xmark', android: 'close', web: 'close' }}
                  size={20}
                  tintColor={colors.textSecondary}
                />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.formScroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {Boolean(error) && (
                <View
                  style={[
                    styles.errorBox,
                    {
                      borderColor: colors.danger,
                      backgroundColor:
                        scheme === 'dark' ? 'rgba(248, 113, 113, 0.14)' : 'rgba(239, 68, 68, 0.08)',
                    },
                  ]}
                >
                  <ThemedText type="small" style={{ color: colors.danger, fontWeight: '600' }}>
                    {error}
                  </ThemedText>
                </View>
              )}

              {/* Tipe Transaksi */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Jenis transaksi
                </ThemedText>
                <View
                  style={[
                    styles.typeToggle,
                    { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                  ]}
                >
                  {(['expense', 'income'] as const).map((item) => {
                    const active = type === item;
                    return (
                      <Pressable
                        key={item}
                        onPress={() => handleTypeChange(item)}
                        style={[styles.typeBtn, active && { backgroundColor: colors.text }]}
                      >
                        <ThemedText
                          style={[
                            styles.typeText,
                            { color: active ? colors.background : colors.textSecondary },
                          ]}
                        >
                          {item === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Nominal Rupiah */}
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
                  style={[
                    styles.amountInput,
                    {
                      color: colors.text,
                      backgroundColor: colors.backgroundElement,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder="Contoh: 50000"
                  placeholderTextColor={colors.textSecondary}
                  value={amountText}
                  onChangeText={(text) => setAmountText(text.replace(/[^0-9]/g, ''))}
                  keyboardType="numeric"
                />
                <View style={styles.chipRow}>
                  {QUICK_AMOUNTS.map((item) => (
                    <Pressable
                      key={item.value}
                      onPress={() => handleQuickAddAmount(item.value)}
                      style={[
                        styles.chipBtn,
                        { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                      ]}
                    >
                      <ThemedText style={[styles.chipText, { color: colors.text }]}>
                        {item.label}
                      </ThemedText>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Kategori */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Kategori
                </ThemedText>
                {filteredCategories.length === 0 ? (
                  <ThemedText type="small" themeColor="textSecondary">
                    Belum ada kategori untuk tipe ini.
                  </ThemedText>
                ) : (
                  <View style={styles.chipRow}>
                    {filteredCategories.map((cat) => {
                      const selected = cat.id === categoryId;
                      return (
                        <Pressable
                          key={cat.id}
                          onPress={() => setCategoryId(cat.id)}
                          style={[
                            styles.categoryChip,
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
                )}
              </View>

              {/* Tanggal */}
              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <ThemedText type="smallBold" style={{ color: colors.text }}>
                    Tanggal
                  </ThemedText>
                  <View style={styles.datePresetRow}>
                    <Pressable
                      onPress={() => setOccurredAt(getTodayISO())}
                      style={[styles.miniPill, { backgroundColor: colors.backgroundElement }]}
                    >
                      <ThemedText style={[styles.miniPillText, { color: colors.text }]}>
                        Hari ini
                      </ThemedText>
                    </Pressable>
                    <Pressable
                      onPress={() => setOccurredAt(getDaysAgoISO(1))}
                      style={[styles.miniPill, { backgroundColor: colors.backgroundElement }]}
                    >
                      <ThemedText style={[styles.miniPillText, { color: colors.text }]}>
                        Kemarin
                      </ThemedText>
                    </Pressable>
                  </View>
                </View>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      backgroundColor: colors.backgroundElement,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textSecondary}
                  value={occurredAt}
                  onChangeText={setOccurredAt}
                  maxLength={10}
                />
              </View>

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
                          styles.categoryChip,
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
                  Merchant / Tempat (opsional)
                </ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      backgroundColor: colors.backgroundElement,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder="Contoh: Alfamart, Warteg Bahari, PT Maju"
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
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      backgroundColor: colors.backgroundElement,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder="Contoh: Makan siang bersama tim"
                  placeholderTextColor={colors.textSecondary}
                  value={description}
                  onChangeText={setDescription}
                  maxLength={200}
                />
              </View>
            </ScrollView>

            <View style={[styles.sheetFooter, { borderTopColor: colors.border }]}>
              <Pressable
                onPress={onClose}
                style={[styles.cancelBtn, { borderColor: colors.border }]}
              >
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Batal
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={handleSave}
                disabled={submitting}
                style={[
                  styles.saveBtn,
                  { backgroundColor: colors.text, opacity: submitting ? 0.6 : 1 },
                ]}
              >
                <ThemedText type="smallBold" style={{ color: colors.background }}>
                  {submitting
                    ? 'Menyimpan…'
                    : isEditing
                      ? 'Simpan perubahan'
                      : 'Simpan transaksi'}
                </ThemedText>
              </Pressable>
            </View>
          </GlassCard>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.52)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.three,
  },
  backdropDismiss: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheetWrap: {
    width: '100%',
    maxWidth: MaxContentWidth - 140,
    maxHeight: '90%',
  },
  sheetCard: {
    width: '100%',
    maxHeight: '100%',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three + 4,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  formScroll: {
    padding: Spacing.three + 4,
    gap: Spacing.three,
  },
  errorBox: {
    padding: Spacing.two + 4,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  fieldGroup: {
    gap: Spacing.two,
  },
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
  typeToggle: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  typeBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  amountInput: {
    minHeight: 54,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  input: {
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontSize: 15,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chipBtn: {
    paddingHorizontal: Spacing.two + 4,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  categoryChip: {
    paddingHorizontal: Spacing.three - 2,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  datePresetRow: {
    flexDirection: 'row',
    gap: Spacing.one + 2,
  },
  miniPill: {
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  miniPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  sheetFooter: {
    flexDirection: 'row',
    gap: Spacing.two + 4,
    padding: Spacing.three + 4,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  cancelBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    flex: 1.6,
    minHeight: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

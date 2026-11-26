import { SymbolView } from 'expo-symbols';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';

import { ApiErrorClass, categoryApi } from '@/shared/api/client';
import type { Category, TransactionType } from '@/shared/api/types';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { Colors, MaxContentWidth, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

export const CATEGORY_ICONS = [
  { key: 'restaurant', ios: 'fork.knife', android: 'restaurant' as const, label: 'Makan' },
  { key: 'directions_car', ios: 'car.fill', android: 'directions_car' as const, label: 'Transport' },
  { key: 'receipt', ios: 'doc.text.fill', android: 'receipt_long' as const, label: 'Tagihan' },
  { key: 'shopping_bag', ios: 'bag.fill', android: 'shopping_bag' as const, label: 'Belanja' },
  { key: 'home', ios: 'house.fill', android: 'home' as const, label: 'Rumah' },
  { key: 'favorite', ios: 'heart.fill', android: 'favorite' as const, label: 'Kesehatan' },
  { key: 'movie', ios: 'film.fill', android: 'movie' as const, label: 'Hiburan' },
  { key: 'school', ios: 'book.fill', android: 'school' as const, label: 'Edukasi' },
  { key: 'payments', ios: 'banknote.fill', android: 'payments' as const, label: 'Gaji' },
  { key: 'work', ios: 'briefcase.fill', android: 'work' as const, label: 'Usaha' },
  { key: 'savings', ios: 'chart.line.uptrend.xyaxis', android: 'savings' as const, label: 'Investasi' },
  { key: 'card_giftcard', ios: 'gift.fill', android: 'card_giftcard' as const, label: 'Hadiah' },
];

const COLOR_SWATCHES = [
  '#000000',
  '#52525B',
  '#10B981',
  '#EF4444',
  '#F59E0B',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
];

type CategoryFormModalProps = {
  visible: boolean;
  editingCategory: Category | null;
  defaultType?: TransactionType;
  onClose: () => void;
  onSaved: () => void;
};

export function CategoryFormModal({
  visible,
  editingCategory,
  defaultType = 'expense',
  onClose,
  onSaved,
}: CategoryFormModalProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const [name, setName] = useState(editingCategory?.name ?? '');
  const [type, setType] = useState<TransactionType>(editingCategory?.type ?? defaultType);
  const [icon, setIcon] = useState(
    editingCategory?.icon || (defaultType === 'income' ? 'payments' : 'restaurant')
  );
  const [color, setColor] = useState(
    editingCategory?.color || (scheme === 'dark' ? '#FFFFFF' : '#000000')
  );
  const [isEssential, setIsEssential] = useState(editingCategory?.is_essential ?? false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(editingCategory);

  const handleSave = async () => {
    setError('');
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Nama kategori wajib diisi');
      return;
    }

    setSubmitting(true);
    try {
      if (editingCategory) {
        await categoryApi.update(editingCategory.id, {
          name: trimmed,
          icon,
          color,
          is_essential: isEssential,
        });
      } else {
        await categoryApi.create({
          name: trimmed,
          type,
          icon,
          color,
          is_essential: isEssential,
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiErrorClass) {
        if (err.status === 409 || err.code === 'CONFLICT') {
          setError('Nama kategori sudah digunakan untuk tipe ini');
        } else {
          setError(err.message || 'Gagal menyimpan kategori');
        }
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Terjadi kesalahan saat menyimpan kategori');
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
                {isEditing ? 'Ubah kategori' : 'Tambah kategori'}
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

              {/* Tipe Kategori */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Tipe
                </ThemedText>
                <View
                  style={[
                    styles.typeToggle,
                    {
                      backgroundColor: colors.backgroundElement,
                      borderColor: colors.border,
                      opacity: isEditing ? 0.6 : 1,
                    },
                  ]}
                >
                  {(['expense', 'income'] as const).map((item) => {
                    const active = type === item;
                    return (
                      <Pressable
                        key={item}
                        disabled={isEditing}
                        onPress={() => setType(item)}
                        style={[
                          styles.typeBtn,
                          active && { backgroundColor: colors.text },
                        ]}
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
                {isEditing && (
                  <ThemedText style={[styles.helperText, { color: colors.textSecondary }]}>
                    Tipe kategori tidak dapat diubah setelah dibuat.
                  </ThemedText>
                )}
              </View>

              {/* Nama */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Nama kategori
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
                  placeholder="Contoh: Kopi, Listrik, Bonus"
                  placeholderTextColor={colors.textSecondary}
                  value={name}
                  onChangeText={setName}
                  maxLength={50}
                />
              </View>

              {/* Ikon */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Ikon
                </ThemedText>
                <View style={styles.iconGrid}>
                  {CATEGORY_ICONS.map((item) => {
                    const selected = icon === item.key;
                    return (
                      <Pressable
                        key={item.key}
                        onPress={() => setIcon(item.key)}
                        style={[
                          styles.iconCell,
                          {
                            backgroundColor: selected ? colors.text : colors.backgroundElement,
                            borderColor: selected ? colors.text : colors.border,
                          },
                        ]}
                      >
                        <SymbolView
                          name={{
                            ios: item.ios as never,
                            android: item.android,
                            web: item.android,
                          }}
                          size={18}
                          tintColor={selected ? colors.background : colors.text}
                        />
                        <ThemedText
                          numberOfLines={1}
                          style={[
                            styles.iconLabel,
                            { color: selected ? colors.background : colors.textSecondary },
                          ]}
                        >
                          {item.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Warna */}
              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Warna penanda
                </ThemedText>
                <View style={styles.swatchRow}>
                  {COLOR_SWATCHES.map((hex) => {
                    const selected = color.toLowerCase() === hex.toLowerCase();
                    return (
                      <Pressable
                        key={hex}
                        onPress={() => setColor(hex)}
                        style={[
                          styles.swatchOuter,
                          {
                            borderColor: selected ? colors.text : 'transparent',
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.swatchInner,
                            {
                              backgroundColor: hex,
                              borderColor: colors.border,
                            },
                          ]}
                        />
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Essential Toggle */}
              <View
                style={[
                  styles.switchRow,
                  {
                    backgroundColor: colors.backgroundElement,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <ThemedText type="smallBold" style={{ color: colors.text }}>
                    Kebutuhan pokok
                  </ThemedText>
                  <ThemedText style={[styles.helperText, { color: colors.textSecondary }]}>
                    Tandai jika termasuk pengeluaran rutin utama
                  </ThemedText>
                </View>
                <Switch
                  value={isEssential}
                  onValueChange={setIsEssential}
                  trackColor={{ false: colors.backgroundSelected, true: colors.text }}
                  thumbColor={colors.background}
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
                  {submitting ? 'Menyimpan…' : isEditing ? 'Simpan perubahan' : 'Simpan kategori'}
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
    maxWidth: MaxContentWidth - 160,
    maxHeight: '88%',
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
  helperText: {
    fontSize: 12,
  },
  input: {
    minHeight: 50,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontSize: 15,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  iconCell: {
    width: '23%',
    minWidth: 68,
    paddingVertical: Spacing.two,
    paddingHorizontal: 4,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  iconLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two + 2,
  },
  swatchOuter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchInner: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: 1,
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

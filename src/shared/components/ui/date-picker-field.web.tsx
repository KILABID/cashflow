import { SymbolView } from 'expo-symbols';
import { createElement, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/shared/components/ui/themed-text';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { formatDateID, toISODate } from '@/shared/utils/format';

interface DatePickerFieldProps {
  value: string;
  onChange: (isoDate: string) => void;
  maximumDate?: Date;
}

export function DatePickerField({ value, onChange, maximumDate }: DatePickerFieldProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];
  const inputRef = useRef<HTMLInputElement | null>(null);

  const maxISO = maximumDate ? toISODate(maximumDate) : undefined;

  const openPicker = () => {
    const el = inputRef.current as (HTMLInputElement & { showPicker?: () => void }) | null;
    if (!el) return;
    if (typeof el.showPicker === 'function') {
      el.showPicker();
    } else {
      el.focus();
      el.click();
    }
  };

  return (
    <Pressable
      onPress={openPicker}
      style={({ pressed }) => [
        styles.trigger,
        {
          backgroundColor: colors.backgroundElement,
          borderColor: colors.border,
        },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={styles.left}>
        <SymbolView
          name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
          size={18}
          tintColor={colors.text}
        />
        <ThemedText style={[styles.dateText, { color: colors.text }]}>
          {formatDateID(value)}
        </ThemedText>
      </View>

      <ThemedText style={[styles.isoHint, { color: colors.textSecondary }]}>
        {value}
      </ThemedText>

      {createElement('input', {
        ref: inputRef,
        type: 'date',
        value,
        max: maxISO,
        onChange: (e: { target: { value: string } }) => {
          if (e.target.value) {
            onChange(e.target.value);
          }
        },
        'aria-label': 'Pilih tanggal transaksi',
        style: {
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0,
          cursor: 'pointer',
        },
      })}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  trigger: {
    position: 'relative',
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    overflow: 'hidden',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  dateText: {
    fontSize: 15,
    fontWeight: '600',
  },
  isoHint: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
});

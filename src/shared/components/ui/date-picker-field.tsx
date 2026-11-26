import DateTimePicker, { type DateTimePickerChangeEvent } from '@react-native-community/datetimepicker';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/shared/components/ui/themed-text';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { formatDateID, parseISODate, toISODate } from '@/shared/utils/format';

interface DatePickerFieldProps {
  value: string;
  onChange: (isoDate: string) => void;
  maximumDate?: Date;
}

export function DatePickerField({ value, onChange, maximumDate }: DatePickerFieldProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];
  const [open, setOpen] = useState(false);

  const selectedDate = parseISODate(value);

  const handleValueChange = (_event: DateTimePickerChangeEvent, date: Date) => {
    if (Platform.OS === 'android') {
      setOpen(false);
    }
    onChange(toISODate(date));
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => setOpen((prev) => !prev)}
        style={({ pressed }) => [
          styles.trigger,
          {
            backgroundColor: colors.backgroundElement,
            borderColor: open ? colors.text : colors.border,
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
      </Pressable>

      {open && (
        <View
          style={[
            styles.pickerWrap,
            Platform.OS === 'ios' && {
              backgroundColor: colors.backgroundElement,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: Radius.md,
              padding: Spacing.two,
            },
          ]}
        >
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            maximumDate={maximumDate}
            themeVariant={scheme}
            onValueChange={handleValueChange}
            onDismiss={() => setOpen(false)}
          />
          {Platform.OS === 'ios' && (
            <Pressable
              onPress={() => setOpen(false)}
              style={[styles.doneBtn, { backgroundColor: colors.text }]}
            >
              <ThemedText style={[styles.doneText, { color: colors.background }]}>
                Selesai
              </ThemedText>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  trigger: {
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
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
  pickerWrap: {
    overflow: 'hidden',
  },
  doneBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: Radius.full,
    marginTop: Spacing.one,
  },
  doneText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/shared/components/ui/themed-text';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

export interface SegmentOption<T extends string> {
  key: T;
  label: string;
}

interface SegmentedFilterProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  compact?: boolean;
}

export function SegmentedFilter<T extends string>({
  options,
  value,
  onChange,
  compact = false,
}: SegmentedFilterProps<T>) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  return (
    <View
      style={[
        styles.bar,
        compact && styles.barCompact,
        { backgroundColor: colors.backgroundElement, borderColor: colors.border },
      ]}
    >
      {options.map((opt) => {
        const active = value === opt.key;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={[
              compact ? styles.tabCompact : styles.tab,
              active && { backgroundColor: colors.text },
            ]}
          >
            <ThemedText
              style={[
                styles.label,
                { color: active ? colors.background : colors.textSecondary },
              ]}
            >
              {opt.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  barCompact: {
    padding: 3,
  },
  tab: {
    flex: 1,
    minHeight: 38,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabCompact: {
    paddingHorizontal: Spacing.three - 2,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});

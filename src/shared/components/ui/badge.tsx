import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/shared/components/ui/themed-text';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

export type BadgeVariant = 'neutral' | 'income' | 'expense' | 'inverted';

type BadgeProps = {
  label: string;
  variant?: BadgeVariant;
  style?: StyleProp<ViewStyle>;
};

export function Badge({ label, variant = 'neutral', style }: BadgeProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const getColors = () => {
    switch (variant) {
      case 'income':
        return {
          bg: scheme === 'dark' ? 'rgba(52, 211, 153, 0.14)' : 'rgba(16, 185, 129, 0.12)',
          text: colors.success,
          border: scheme === 'dark' ? 'rgba(52, 211, 153, 0.28)' : 'rgba(16, 185, 129, 0.25)',
        };
      case 'expense':
        return {
          bg: scheme === 'dark' ? 'rgba(248, 113, 113, 0.14)' : 'rgba(239, 68, 68, 0.1)',
          text: colors.danger,
          border: scheme === 'dark' ? 'rgba(248, 113, 113, 0.28)' : 'rgba(239, 68, 68, 0.22)',
        };
      case 'inverted':
        return {
          bg: 'rgba(255, 255, 255, 0.14)',
          text: '#FFFFFF',
          border: 'rgba(255, 255, 255, 0.22)',
        };
      default:
        return {
          bg: colors.backgroundElement,
          text: colors.textSecondary,
          border: colors.border,
        };
    }
  };

  const palette = getColors();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
        style,
      ]}
    >
      <ThemedText style={[styles.text, { color: palette.text }]}>{label}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
});

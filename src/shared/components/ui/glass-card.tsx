import { GlassView } from 'expo-glass-effect';
import React from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Glass, Radius, Shadow, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

export type GlassCardVariant = 'default' | 'hero' | 'subtle';

type GlassCardProps = {
  children: React.ReactNode;
  variant?: GlassCardVariant;
  style?: StyleProp<ViewStyle>;
  noPadding?: boolean;
};

export function GlassCard({
  children,
  variant = 'default',
  style,
  noPadding = false,
}: GlassCardProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];
  const glass = Glass[scheme];

  if (variant === 'hero') {
    const isDark = scheme === 'dark';
    return (
      <View
        style={[
          styles.base,
          noPadding ? null : styles.heroPadding,
          {
            backgroundColor: isDark ? '#141416' : '#000000',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.9)',
            borderWidth: 1,
          },
          Shadow.lg,
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  const containerStyle: StyleProp<ViewStyle> = [
    styles.base,
    noPadding ? null : styles.defaultPadding,
    {
      backgroundColor: variant === 'subtle' ? colors.backgroundElement : glass.backgroundColor,
      borderColor: glass.borderColor,
      borderWidth: glass.borderWidth,
    },
    variant === 'default' ? Shadow.sm : null,
    style,
  ];

  if (Platform.OS === 'web') {
    return <View style={[containerStyle, webGlassStyle]}>{children}</View>;
  }

  return (
    <GlassView style={containerStyle} glassEffectStyle="regular">
      {children}
    </GlassView>
  );
}

const webGlassStyle = {
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
} as ViewStyle;

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
  },
  defaultPadding: {
    padding: Spacing.three,
  },
  heroPadding: {
    padding: Spacing.four,
  },
});

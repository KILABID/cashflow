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

  const surfaceBackground =
    variant === 'subtle'
      ? colors.backgroundElement
      : Platform.OS === 'android'
        ? scheme === 'dark'
          ? '#121214'
          : '#FFFFFF'
        : glass.backgroundColor;

  const containerStyle: StyleProp<ViewStyle> = [
    styles.base,
    noPadding ? null : styles.defaultPadding,
    {
      backgroundColor: surfaceBackground,
      borderColor: glass.borderColor,
      borderWidth: glass.borderWidth,
    },
    Platform.OS !== 'android' && variant === 'default' ? Shadow.sm : null,
    style,
  ];

  if (Platform.OS === 'ios') {
    return (
      <GlassView style={containerStyle} glassEffectStyle="regular">
        {children}
      </GlassView>
    );
  }

  return (
    <View style={[containerStyle, Platform.OS === 'web' ? webGlassStyle : null]}>
      {children}
    </View>
  );
}

const webGlassStyle = {
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
} as ViewStyle;

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.xl,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  defaultPadding: {
    padding: Spacing.three,
  },
  heroPadding: {
    padding: Spacing.four,
  },
});

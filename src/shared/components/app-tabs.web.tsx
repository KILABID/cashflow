import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import React from 'react';
import { Pressable, StyleSheet, useColorScheme, View, type ViewStyle } from 'react-native';

import { ThemedText } from '@/shared/components/ui/themed-text';
import { Colors, Glass, MaxContentWidth, Radius, Shadow, Spacing } from '@/shared/constants/theme';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton>Beranda</TabButton>
          </TabTrigger>
          <TabTrigger name="transactions" href="/transactions" asChild>
            <TabButton>Transaksi</TabButton>
          </TabTrigger>
          <TabTrigger name="categories" href="/categories" asChild>
            <TabButton>Kategori</TabButton>
          </TabTrigger>
          <TabTrigger name="budgets" href="/budgets" asChild>
            <TabButton>Budget</TabButton>
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton>Profil</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export const TabButton = React.forwardRef<any, TabTriggerSlotProps>(function TabButton(
  { children, isFocused, ...props },
  ref
) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  return (
    <Pressable ref={ref} {...props} style={({ pressed }) => pressed && styles.pressed}>
      <View
        style={[
          styles.tabButtonView,
          isFocused
            ? {
                backgroundColor: colors.text,
              }
            : {
                backgroundColor: 'transparent',
              },
        ]}
      >
        <ThemedText
          type="smallBold"
          style={[
            styles.tabLabel,
            { color: isFocused ? colors.background : colors.textSecondary },
          ]}
        >
          {children}
        </ThemedText>
      </View>
    </Pressable>
  );
});

export function CustomTabList(props: TabListProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const glass = Glass[scheme];
  const colors = Colors[scheme];

  return (
    <View {...props} style={styles.tabListContainer}>
      <View
        style={[
          styles.innerContainer,
          {
            backgroundColor: glass.backgroundColor,
            borderColor: glass.borderColor,
            borderWidth: 1,
          },
          Shadow.md,
          webBlurStyle,
        ]}
      >
        <ThemedText type="smallBold" style={[styles.brandText, { color: colors.text }]}>
          Cashflow
        </ThemedText>

        <View style={styles.tabsRow}>{props.children}</View>
      </View>
    </View>
  );
}

const webBlurStyle = {
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
} as ViewStyle;

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    pointerEvents: 'box-none',
  },
  innerContainer: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexGrow: 1,
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
  },
  brandText: {
    marginRight: 'auto',
    paddingLeft: Spacing.two,
    letterSpacing: -0.3,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  pressed: {
    opacity: 0.75,
  },
  tabButtonView: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.full,
  },
  tabLabel: {
    fontSize: 13,
  },
});

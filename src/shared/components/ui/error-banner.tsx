import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/shared/components/ui/themed-text';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { Colors, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorBanner({ message, onRetry, retryLabel = 'Coba lagi' }: ErrorBannerProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  return (
    <GlassCard style={styles.card}>
      <View style={styles.row}>
        <ThemedText type="small" style={[styles.message, { color: colors.danger }]}>
          {message}
        </ThemedText>
        {onRetry && (
          <Pressable onPress={onRetry} style={styles.retryBtn}>
            <ThemedText type="smallBold" style={{ color: colors.text }}>
              {retryLabel}
            </ThemedText>
          </Pressable>
        )}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: Spacing.two + 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  message: {
    flex: 1,
  },
  retryBtn: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
});

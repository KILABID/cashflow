import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/shared/components/ui/themed-text';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

export interface FeedbackMessage {
  type: 'success' | 'error';
  text: string;
}

interface FeedbackBannerProps {
  feedback: FeedbackMessage;
}

export function FeedbackBanner({ feedback }: FeedbackBannerProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const isSuccess = feedback.type === 'success';
  const color = isSuccess ? colors.success : colors.danger;
  const backgroundColor = isSuccess
    ? scheme === 'dark'
      ? 'rgba(52, 211, 153, 0.14)'
      : 'rgba(16, 185, 129, 0.1)'
    : scheme === 'dark'
      ? 'rgba(248, 113, 113, 0.14)'
      : 'rgba(239, 68, 68, 0.08)';

  return (
    <View style={[styles.box, { borderColor: color, backgroundColor }]}>
      <ThemedText type="small" style={[styles.text, { color }]}>
        {feedback.text}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    padding: Spacing.two + 4,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  text: {
    fontWeight: '600',
  },
});

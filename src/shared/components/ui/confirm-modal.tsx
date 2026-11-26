import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/shared/components/ui/themed-text';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  description: string;
  errorMessage?: string | null;
  confirmLabel?: string;
  loadingLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  visible,
  title,
  description,
  errorMessage,
  confirmLabel = 'Hapus',
  loadingLabel = 'Menghapus…',
  cancelLabel = 'Batal',
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <GlassCard style={styles.card}>
          <ThemedText style={[styles.title, { color: colors.text }]}>{title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.description}>
            {description}
          </ThemedText>

          {Boolean(errorMessage) && (
            <ThemedText type="small" style={[styles.errorText, { color: colors.danger }]}>
              {errorMessage}
            </ThemedText>
          )}

          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              style={[styles.btn, { borderColor: colors.border, borderWidth: 1 }]}
            >
              <ThemedText type="smallBold" style={{ color: colors.text }}>
                {cancelLabel}
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              disabled={loading}
              style={[
                styles.btn,
                { backgroundColor: colors.danger, opacity: loading ? 0.6 : 1 },
              ]}
            >
              <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>
                {loading ? loadingLabel : confirmLabel}
              </ThemedText>
            </Pressable>
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  card: {
    width: '100%',
    maxWidth: 360,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  description: {
    marginTop: 6,
  },
  errorText: {
    marginTop: Spacing.two,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two + 4,
    marginTop: Spacing.four,
  },
  btn: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

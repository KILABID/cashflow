import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/shared/components/ui/themed-text';
import { FeedbackBanner, type FeedbackMessage } from '@/shared/components/ui/feedback-banner';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { Colors, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

interface ProfilePasswordFormProps {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  saving: boolean;
  feedback: FeedbackMessage | null;
  onChangeCurrentPassword: (value: string) => void;
  onChangeNewPassword: (value: string) => void;
  onChangeConfirmPassword: (value: string) => void;
  onSubmit: () => void;
}

export function ProfilePasswordForm({
  currentPassword,
  newPassword,
  confirmPassword,
  saving,
  feedback,
  onChangeCurrentPassword,
  onChangeNewPassword,
  onChangeConfirmPassword,
  onSubmit,
}: ProfilePasswordFormProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const inputStyle = [
    styles.input,
    {
      color: colors.text,
      backgroundColor: colors.backgroundElement,
      borderColor: colors.border,
    },
  ];

  return (
    <View style={styles.section}>
      <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
        Keamanan & password
      </ThemedText>

      <GlassCard style={styles.formCard}>
        {feedback && <FeedbackBanner feedback={feedback} />}

        <View style={styles.fieldGroup}>
          <ThemedText type="smallBold" style={{ color: colors.text }}>
            Password saat ini
          </ThemedText>
          <TextInput
            style={inputStyle}
            placeholder="••••••••"
            placeholderTextColor={colors.textSecondary}
            value={currentPassword}
            onChangeText={onChangeCurrentPassword}
            secureTextEntry
          />
        </View>

        <View style={styles.fieldGroup}>
          <ThemedText type="smallBold" style={{ color: colors.text }}>
            Password baru
          </ThemedText>
          <TextInput
            style={inputStyle}
            placeholder="Minimal 8 karakter (huruf & angka)"
            placeholderTextColor={colors.textSecondary}
            value={newPassword}
            onChangeText={onChangeNewPassword}
            secureTextEntry
          />
        </View>

        <View style={styles.fieldGroup}>
          <ThemedText type="smallBold" style={{ color: colors.text }}>
            Konfirmasi password baru
          </ThemedText>
          <TextInput
            style={inputStyle}
            placeholder="Ulangi password baru"
            placeholderTextColor={colors.textSecondary}
            value={confirmPassword}
            onChangeText={onChangeConfirmPassword}
            secureTextEntry
          />
        </View>

        <Pressable
          onPress={onSubmit}
          disabled={saving}
          style={({ pressed }) => [
            styles.secondaryBtn,
            {
              borderColor: colors.text,
              backgroundColor: colors.surface,
              opacity: saving ? 0.6 : 1,
            },
            pressed && { opacity: 0.75 },
          ]}
        >
          <ThemedText style={[styles.secondaryBtnText, { color: colors.text }]}>
            {saving ? 'Memproses…' : 'Ubah password'}
          </ThemedText>
        </Pressable>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two + 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  formCard: {
    gap: Spacing.three,
  },
  fieldGroup: {
    gap: Spacing.two,
  },
  input: {
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontSize: 15,
  },
  secondaryBtn: {
    minHeight: 48,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.one,
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});

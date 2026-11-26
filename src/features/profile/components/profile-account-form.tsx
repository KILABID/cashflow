import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/shared/components/ui/themed-text';
import { FeedbackBanner, type FeedbackMessage } from '@/shared/components/ui/feedback-banner';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { Colors, Radius, Shadow, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Jakarta', label: 'WIB (Jakarta)' },
  { value: 'Asia/Makassar', label: 'WITA (Makassar)' },
  { value: 'Asia/Jayapura', label: 'WIT (Jayapura)' },
  { value: 'Asia/Singapore', label: 'Singapura' },
  { value: 'UTC', label: 'UTC' },
];

interface ProfileAccountFormProps {
  name: string;
  timezone: string;
  saving: boolean;
  feedback: FeedbackMessage | null;
  onChangeName: (value: string) => void;
  onChangeTimezone: (value: string) => void;
  onSave: () => void;
}

export function ProfileAccountForm({
  name,
  timezone,
  saving,
  feedback,
  onChangeName,
  onChangeTimezone,
  onSave,
}: ProfileAccountFormProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  return (
    <View style={styles.section}>
      <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
        Informasi akun
      </ThemedText>

      <GlassCard style={styles.formCard}>
        {feedback && <FeedbackBanner feedback={feedback} />}

        <View style={styles.fieldGroup}>
          <ThemedText type="smallBold" style={{ color: colors.text }}>
            Nama lengkap
          </ThemedText>
          <TextInput
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.backgroundElement,
                borderColor: colors.border,
              },
            ]}
            placeholder="Nama Anda"
            placeholderTextColor={colors.textSecondary}
            value={name}
            onChangeText={onChangeName}
            maxLength={80}
          />
        </View>

        <View style={styles.fieldGroup}>
          <ThemedText type="smallBold" style={{ color: colors.text }}>
            Zona waktu
          </ThemedText>
          <View style={styles.tzWrap}>
            {TIMEZONE_OPTIONS.map((opt) => {
              const active = timezone === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => onChangeTimezone(opt.value)}
                  style={[
                    styles.tzChip,
                    {
                      backgroundColor: active ? colors.text : colors.backgroundElement,
                      borderColor: active ? colors.text : colors.border,
                    },
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.tzText,
                      { color: active ? colors.background : colors.text },
                    ]}
                  >
                    {opt.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          onPress={onSave}
          disabled={saving}
          style={({ pressed }) => [
            styles.primaryBtn,
            { backgroundColor: colors.text, opacity: saving ? 0.6 : 1 },
            Shadow.sm,
            pressed && { opacity: 0.85 },
          ]}
        >
          <ThemedText style={[styles.primaryBtnText, { color: colors.background }]}>
            {saving ? 'Menyimpan…' : 'Simpan profil'}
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
  tzWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  tzChip: {
    paddingHorizontal: Spacing.three - 2,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  tzText: {
    fontSize: 13,
    fontWeight: '600',
  },
  primaryBtn: {
    minHeight: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.one,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});

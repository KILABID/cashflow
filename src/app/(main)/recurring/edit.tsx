import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { recurringApi, type RecurringTransaction } from '@/features/recurring/api';
import { RecurringForm } from '@/features/recurring/components/recurring-form';
import { ErrorBanner } from '@/shared/components/ui/error-banner';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { ThemedView } from '@/shared/components/ui/themed-view';
import { Colors, MaxContentWidth, Radius, Spacing } from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

export default function EditRecurringScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const [item, setItem] = useState<RecurringTransaction | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState<string | null>(id ? null : 'ID jadwal tidak ditemukan');

  useEffect(() => {
    if (!id) return;
    let active = true;
    recurringApi
      .get(id)
      .then((res) => {
        if (active && res.data) {
          setItem(res.data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Gagal memuat jadwal');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (!loading && item) {
    return <RecurringForm initialItem={item} />;
  }

  return (
    <ThemedView type="background" style={styles.screen}>
      <View style={[styles.container, { paddingTop: insets.top + Spacing.three }]}>
        <View style={styles.inner}>
          {Boolean(error) && <ErrorBanner message={error ?? ''} />}
          {loading ? (
            <GlassCard style={styles.card}>
              <Skeleton height={24} width={180} />
              <Skeleton height={48} />
              <Skeleton height={48} />
            </GlassCard>
          ) : (
            <Pressable
              onPress={() => router.back()}
              style={[styles.backBtn, { backgroundColor: colors.text }]}
            >
              <ThemedText type="smallBold" style={{ color: colors.background }}>
                Kembali
              </ThemedText>
            </Pressable>
          )}
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: { paddingHorizontal: Spacing.three + 4, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three },
  card: { gap: Spacing.three },
  backBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 2,
    borderRadius: Radius.full,
  },
});

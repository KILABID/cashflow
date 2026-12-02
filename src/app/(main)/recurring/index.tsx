import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RecurringRow } from '@/features/recurring/components/recurring-row';
import {
  useRecurringData,
  type RecurringStatusFilter,
  type RecurringTypeFilter,
} from '@/features/recurring/hooks/use-recurring-data';
import { ConfirmModal } from '@/shared/components/ui/confirm-modal';
import { ErrorBanner } from '@/shared/components/ui/error-banner';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { SegmentedFilter } from '@/shared/components/ui/segmented-filter';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { ThemedView } from '@/shared/components/ui/themed-view';
import {
  BottomTabInset,
  Colors,
  MaxContentWidth,
  Radius,
  Shadow,
  Spacing,
} from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

const TYPE_OPTIONS: readonly { key: RecurringTypeFilter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'expense', label: 'Pengeluaran' },
  { key: 'income', label: 'Pemasukan' },
];

const STATUS_OPTIONS: readonly { key: RecurringStatusFilter; label: string }[] = [
  { key: 'all', label: 'Semua status' },
  { key: 'active', label: 'Aktif' },
  { key: 'paused', label: 'Dijeda' },
];

export default function RecurringListScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const {
    items,
    categoryMap,
    typeFilter,
    statusFilter,
    loading,
    refreshing,
    togglingId,
    error,
    setTypeFilter,
    setStatusFilter,
    loadRecurring,
    togglePauseResume,
    deleteRecurring,
  } = useRecurringData();

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!deletingId) return;
    setDeleting(true);
    try {
      await deleteRecurring(deletingId);
      setDeletingId(null);
    } catch {
      setDeletingId(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <ThemedView type="background" style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + Spacing.three,
            paddingBottom: insets.bottom + BottomTabInset + Spacing.four,
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadRecurring(true)}
            tintColor={colors.text}
          />
        }
      >
        <Animated.View entering={FadeInDown.duration(300)} style={styles.inner}>
          <View style={styles.header}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={10}
              style={[styles.backBtn, { backgroundColor: colors.backgroundElement }]}
            >
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                size={18}
                tintColor={colors.text}
              />
            </Pressable>
            <View style={{ flex: 1 }}>
              <ThemedText style={[styles.title, { color: colors.text }]}>
                Transaksi Berulang
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Kelola langganan dan tagihan rutin
              </ThemedText>
            </View>
            <Pressable
              onPress={() => router.push('/recurring/create')}
              style={({ pressed }) => [
                styles.addButton,
                { backgroundColor: colors.text },
                Shadow.sm,
                pressed && { opacity: 0.8 },
              ]}
            >
              <SymbolView
                name={{ ios: 'plus', android: 'add', web: 'add' }}
                size={16}
                tintColor={colors.background}
              />
              <ThemedText style={[styles.addButtonText, { color: colors.background }]}>
                Tambah
              </ThemedText>
            </Pressable>
          </View>

          <Pressable
            onPress={() => router.push('/recurring/upcoming')}
            style={({ pressed }) => [
              styles.upcomingBanner,
              { backgroundColor: colors.surface, borderColor: colors.border },
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={styles.upcomingLeft}>
              <SymbolView
                name={{ ios: 'calendar.badge.clock', android: 'event_upcoming', web: 'event' }}
                size={18}
                tintColor={colors.text}
              />
              <ThemedText type="smallBold" style={{ color: colors.text }}>
                Lihat tagihan yang akan datang
              </ThemedText>
            </View>
            <SymbolView
              name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
              size={16}
              tintColor={colors.textSecondary}
            />
          </Pressable>

          <SegmentedFilter options={TYPE_OPTIONS} value={typeFilter} onChange={setTypeFilter} />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
          >
            {STATUS_OPTIONS.map((opt) => {
              const active = statusFilter === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => setStatusFilter(opt.key)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.text : colors.backgroundElement,
                      borderColor: active ? colors.text : colors.border,
                    },
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.chipText,
                      { color: active ? colors.background : colors.text },
                    ]}
                  >
                    {opt.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>

          {Boolean(error) && (
            <ErrorBanner message={error ?? ''} onRetry={() => loadRecurring()} />
          )}

          <GlassCard noPadding>
            {loading && items.length === 0 ? (
              <View style={styles.skeletonList}>
                <Skeleton height={68} />
                <Skeleton height={68} />
                <Skeleton height={68} />
              </View>
            ) : items.length === 0 ? (
              <View style={styles.emptyBox}>
                <ThemedText type="default" style={{ color: colors.text, fontWeight: '600' }}>
                  Belum ada jadwal berulang
                </ThemedText>
                <ThemedText
                  type="small"
                  themeColor="textSecondary"
                  style={styles.emptySubtitle}
                >
                  Tambahkan langganan atau cicilan rutin agar tidak terlewat.
                </ThemedText>
                <Pressable
                  onPress={() => router.push('/recurring/create')}
                  style={[styles.emptyCta, { backgroundColor: colors.text }]}
                >
                  <ThemedText type="smallBold" style={{ color: colors.background }}>
                    Buat jadwal
                  </ThemedText>
                </Pressable>
              </View>
            ) : (
              items.map((item, idx) => (
                <RecurringRow
                  key={item.id}
                  item={item}
                  categoryName={categoryMap[item.category_id]?.name}
                  showDivider={idx > 0}
                  toggling={togglingId === item.id}
                  onToggleStatus={() => togglePauseResume(item)}
                  onEdit={() => router.push(`/recurring/edit?id=${item.id}`)}
                  onDelete={() => setDeletingId(item.id)}
                />
              ))
            )}
          </GlassCard>
        </Animated.View>
      </ScrollView>

      <ConfirmModal
        visible={Boolean(deletingId)}
        title="Hapus jadwal berulang?"
        description="Template transaksi berulang ini akan dihapus. Transaksi yang sudah tercatat sebelumnya tetap tersimpan."
        loading={deleting}
        onCancel={() => setDeletingId(null)}
        onConfirm={confirmDelete}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: Spacing.three + 4, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three + 2 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.5 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 42,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.full,
  },
  addButtonText: { fontSize: 14, fontWeight: '700' },
  upcomingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 4,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  upcomingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  chipsScroll: { gap: Spacing.two, alignItems: 'center' },
  chip: {
    paddingHorizontal: Spacing.three - 2,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  skeletonList: { padding: Spacing.three, gap: Spacing.three },
  emptyBox: {
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  emptySubtitle: { textAlign: 'center', maxWidth: 270 },
  emptyCta: {
    marginTop: Spacing.one,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 2,
    borderRadius: Radius.full,
  },
});

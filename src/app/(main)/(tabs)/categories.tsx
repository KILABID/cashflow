import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Category } from '@/shared/api/types';
import { CategoryFormModal } from '@/features/categories/components/category-form-modal';
import { CategoryRow } from '@/features/categories/components/category-row';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { ThemedView } from '@/shared/components/ui/themed-view';
import { ConfirmModal } from '@/shared/components/ui/confirm-modal';
import { ErrorBanner } from '@/shared/components/ui/error-banner';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { SegmentedFilter } from '@/shared/components/ui/segmented-filter';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  BottomTabInset,
  Colors,
  MaxContentWidth,
  Radius,
  Spacing,
} from '@/shared/constants/theme';
import { useCategoriesData, type CategoryFilterTab } from '@/features/categories/hooks/use-categories-data';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

const FILTER_OPTIONS: readonly { key: CategoryFilterTab; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'expense', label: 'Pengeluaran' },
  { key: 'income', label: 'Pemasukan' },
];

export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const {
    categories,
    filter,
    setFilter,
    userCategories,
    systemCategories,
    loading,
    refreshing,
    error,
    deletingTarget,
    deleting,
    deleteError,
    setDeletingTarget,
    requestDelete,
    confirmDelete,
    loadCategories,
  } = useCategoriesData();

  const [formVisible, setFormVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormVisible(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setFormVisible(true);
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
            onRefresh={() => loadCategories(true)}
            tintColor={colors.text}
          />
        }
      >
        <Animated.View entering={FadeInDown.duration(300)} style={styles.inner}>
          <View>
            <ThemedText style={[styles.title, { color: colors.text }]}>Kategori</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Kelompokkan pemasukan dan pengeluaran
            </ThemedText>
          </View>

          <SegmentedFilter options={FILTER_OPTIONS} value={filter} onChange={setFilter} />

          {Boolean(error) && (
            <ErrorBanner message={error ?? ''} onRetry={() => loadCategories()} />
          )}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
                Kategori saya
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {userCategories.length} kategori
              </ThemedText>
            </View>

            <GlassCard noPadding>
              {loading && categories.length === 0 ? (
                <View style={styles.skeletonList}>
                  <Skeleton height={44} />
                  <Skeleton height={44} />
                </View>
              ) : userCategories.length === 0 ? (
                <View style={styles.emptyBox}>
                  <ThemedText type="default" style={{ color: colors.text, fontWeight: '600' }}>
                    Belum ada kategori kustom
                  </ThemedText>
                  <ThemedText
                    type="small"
                    themeColor="textSecondary"
                    style={styles.emptySubtitle}
                  >
                    Buat kategori sendiri sesuai kebutuhan pencatatan Anda.
                  </ThemedText>
                  <Pressable
                    onPress={openCreateModal}
                    style={[styles.emptyCta, { backgroundColor: colors.text }]}
                  >
                    <ThemedText type="smallBold" style={{ color: colors.background }}>
                      Buat kategori
                    </ThemedText>
                  </Pressable>
                </View>
              ) : (
                userCategories.map((cat, idx) => (
                  <CategoryRow
                    key={cat.id}
                    category={cat}
                    showDivider={idx > 0}
                    editable
                    onEdit={openEditModal}
                    onDelete={requestDelete}
                  />
                ))
              )}
            </GlassCard>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
                Kategori bawaan
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {systemCategories.length} kategori
              </ThemedText>
            </View>

            <GlassCard noPadding>
              {loading && categories.length === 0 ? (
                <View style={styles.skeletonList}>
                  <Skeleton height={44} />
                  <Skeleton height={44} />
                  <Skeleton height={44} />
                </View>
              ) : systemCategories.length === 0 ? (
                <View style={styles.emptyBox}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Tidak ada kategori bawaan untuk filter ini.
                  </ThemedText>
                </View>
              ) : (
                systemCategories.map((cat, idx) => (
                  <CategoryRow
                    key={cat.id}
                    category={cat}
                    showDivider={idx > 0}
                    editable={false}
                  />
                ))
              )}
            </GlassCard>
          </View>
        </Animated.View>
      </ScrollView>

      {formVisible && (
        <CategoryFormModal
          visible={formVisible}
          editingCategory={editingCategory}
          defaultType={filter === 'income' ? 'income' : 'expense'}
          onClose={() => setFormVisible(false)}
          onSaved={() => loadCategories(true)}
        />
      )}

      <ConfirmModal
        visible={Boolean(deletingTarget)}
        title="Hapus kategori?"
        description={`Kategori “${deletingTarget?.name ?? ''}” akan dihapus dari daftar Anda.`}
        errorMessage={deleteError}
        loading={deleting}
        onCancel={() => setDeletingTarget(null)}
        onConfirm={confirmDelete}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: Spacing.three + 4, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.four },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.5 },
  section: { gap: Spacing.two + 2 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', letterSpacing: -0.2 },
  skeletonList: { padding: Spacing.three, gap: Spacing.three },
  emptyBox: {
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  emptySubtitle: { textAlign: 'center', maxWidth: 260 },
  emptyCta: {
    marginTop: Spacing.one,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 2,
    borderRadius: Radius.full,
  },
});

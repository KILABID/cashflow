import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Transaction } from '@/shared/api/types';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { ThemedView } from '@/shared/components/ui/themed-view';
import { TransactionFilters } from '@/features/transactions/components/transaction-filters';
import { TransactionFormModal } from '@/features/transactions/components/transaction-form-modal';
import { TransactionRow } from '@/features/transactions/components/transaction-row';
import { ConfirmModal } from '@/shared/components/ui/confirm-modal';
import { ErrorBanner } from '@/shared/components/ui/error-banner';
import { GlassCard } from '@/shared/components/ui/glass-card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  BottomTabInset,
  Colors,
  MaxContentWidth,
  Radius,
  Shadow,
  Spacing,
} from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { useTransactionsData } from '@/features/transactions/hooks/use-transactions-data';
import { formatIDR } from '@/shared/utils/format';

export default function TransactionsScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const {
    transactions,
    categories,
    categoryMap,
    visibleFilterCategories,
    typeFilter,
    categoryFilter,
    datePreset,
    page,
    totalPages,
    totalCount,
    loading,
    refreshing,
    error,
    deletingTx,
    deleting,
    setPage,
    setDeletingTx,
    selectType,
    selectCategory,
    selectDatePreset,
    loadData,
    confirmDelete,
  } = useTransactionsData();

  const [formVisible, setFormVisible] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const openCreateModal = () => {
    setEditingTx(null);
    setFormVisible(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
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
            onRefresh={() => loadData(page, true)}
            tintColor={colors.text}
          />
        }
      >
        <Animated.View entering={FadeInDown.duration(300)} style={styles.inner}>
          <View style={styles.header}>
            <View>
              <ThemedText style={[styles.title, { color: colors.text }]}>Transaksi</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {totalCount} catatan tercatat
              </ThemedText>
            </View>
            <Pressable
              onPress={openCreateModal}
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
                Catat
              </ThemedText>
            </Pressable>
          </View>

          <TransactionFilters
            typeFilter={typeFilter}
            categoryFilter={categoryFilter}
            datePreset={datePreset}
            categories={visibleFilterCategories}
            onSelectType={selectType}
            onSelectCategory={selectCategory}
            onSelectDatePreset={selectDatePreset}
          />

          {Boolean(error) && (
            <ErrorBanner message={error ?? ''} onRetry={() => loadData(page)} />
          )}

          <GlassCard noPadding>
            {loading && transactions.length === 0 ? (
              <View style={styles.skeletonList}>
                <Skeleton height={52} />
                <Skeleton height={52} />
                <Skeleton height={52} />
                <Skeleton height={52} />
              </View>
            ) : transactions.length === 0 ? (
              <View style={styles.emptyBox}>
                <ThemedText type="default" style={{ color: colors.text, fontWeight: '600' }}>
                  Belum ada transaksi
                </ThemedText>
                <ThemedText
                  type="small"
                  themeColor="textSecondary"
                  style={styles.emptySubtitle}
                >
                  Tidak ada catatan untuk filter ini. Tambahkan transaksi baru untuk mulai mencatat.
                </ThemedText>
                <Pressable
                  onPress={openCreateModal}
                  style={[styles.emptyCta, { backgroundColor: colors.text }]}
                >
                  <ThemedText type="smallBold" style={{ color: colors.background }}>
                    Catat transaksi
                  </ThemedText>
                </Pressable>
              </View>
            ) : (
              transactions.map((tx, idx) => (
                <TransactionRow
                  key={tx.id}
                  transaction={tx}
                  category={categoryMap[tx.category_id]}
                  showDivider={idx > 0}
                  onPress={() => openEditModal(tx)}
                  onDelete={() => setDeletingTx(tx)}
                />
              ))
            )}
          </GlassCard>

          {totalPages > 1 && (
            <View style={styles.paginationRow}>
              <Pressable
                disabled={page <= 1}
                onPress={() => setPage((p) => Math.max(1, p - 1))}
                style={[
                  styles.pageBtn,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                    opacity: page <= 1 ? 0.45 : 1,
                  },
                ]}
              >
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Sebelumnya
                </ThemedText>
              </Pressable>

              <ThemedText type="small" themeColor="textSecondary">
                Halaman {page} / {totalPages}
              </ThemedText>

              <Pressable
                disabled={page >= totalPages}
                onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                style={[
                  styles.pageBtn,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                    opacity: page >= totalPages ? 0.45 : 1,
                  },
                ]}
              >
                <ThemedText type="smallBold" style={{ color: colors.text }}>
                  Berikutnya
                </ThemedText>
              </Pressable>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {formVisible && (
        <TransactionFormModal
          visible={formVisible}
          editingTransaction={editingTx}
          categories={categories}
          defaultType={typeFilter === 'income' ? 'income' : 'expense'}
          onClose={() => setFormVisible(false)}
          onSaved={() => loadData(page, true)}
        />
      )}

      <ConfirmModal
        visible={Boolean(deletingTx)}
        title="Hapus transaksi?"
        description={`Transaksi sebesar ${deletingTx ? formatIDR(deletingTx.amount) : ''} akan dihapus dari daftar.`}
        loading={deleting}
        onCancel={() => setDeletingTx(null)}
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
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.5 },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 42,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.full,
  },
  addButtonText: { fontSize: 14, fontWeight: '700' },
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
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  pageBtn: {
    minHeight: 42,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

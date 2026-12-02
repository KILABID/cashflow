import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BudgetRow } from '@/features/budget/components/budget-row';
import { getCurrentMonthYM, useBudgetData } from '@/features/budget/hooks/use-budget-data';
import { ConfirmModal } from '@/shared/components/ui/confirm-modal';
import { ErrorBanner } from '@/shared/components/ui/error-banner';
import { GlassCard } from '@/shared/components/ui/glass-card';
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

function shiftMonth(ym: string, delta: number): string {
  const [yStr, mStr] = ym.split('-');
  const d = new Date(parseInt(yStr, 10), parseInt(mStr, 10) - 1 + delta, 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export default function BudgetsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const {
    budgets,
    expenseCategories,
    categoryMap,
    monthFilter,
    categoryFilter,
    loading,
    refreshing,
    error,
    setMonthFilter,
    setCategoryFilter,
    loadBudgets,
    deleteBudget,
  } = useBudgetData();

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!deletingId) return;
    setDeleting(true);
    try {
      await deleteBudget(deletingId);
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
            onRefresh={() => loadBudgets(true)}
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
              <ThemedText style={[styles.title, { color: colors.text }]}>Budget</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Pantau batas pengeluaran bulanan
              </ThemedText>
            </View>
            <Pressable
              onPress={() => router.push('/budgets/create')}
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

          {/* Month Filter Stepper */}
          <View
            style={[
              styles.monthBar,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}
          >
            <Pressable
              onPress={() => setMonthFilter(shiftMonth(monthFilter || getCurrentMonthYM(), -1))}
              hitSlop={10}
              style={styles.monthStepBtn}
            >
              <SymbolView
                name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                size={18}
                tintColor={colors.text}
              />
            </Pressable>
            <Pressable onPress={() => setMonthFilter(getCurrentMonthYM())}>
              <ThemedText style={[styles.monthLabel, { color: colors.text }]}>
                {monthFilter}
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={() => setMonthFilter(shiftMonth(monthFilter || getCurrentMonthYM(), 1))}
              hitSlop={10}
              style={styles.monthStepBtn}
            >
              <SymbolView
                name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                size={18}
                tintColor={colors.text}
              />
            </Pressable>
          </View>

          {/* Category Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
          >
            {[
              { id: 'all', name: 'Semua kategori' },
              ...expenseCategories.map((c) => ({ id: c.id, name: c.name })),
            ].map((item) => {
              const active = categoryFilter === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setCategoryFilter(item.id)}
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
                    {item.name}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>

          {Boolean(error) && (
            <ErrorBanner message={error ?? ''} onRetry={() => loadBudgets()} />
          )}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
                Daftar Budget
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {budgets.length} budget
              </ThemedText>
            </View>

            <GlassCard noPadding>
              {loading && budgets.length === 0 ? (
                <View style={styles.skeletonList}>
                  <Skeleton height={74} />
                  <Skeleton height={74} />
                  <Skeleton height={74} />
                </View>
              ) : budgets.length === 0 ? (
                <View style={styles.emptyBox}>
                  <ThemedText type="default" style={{ color: colors.text, fontWeight: '600' }}>
                    Belum ada budget
                  </ThemedText>
                  <ThemedText
                    type="small"
                    themeColor="textSecondary"
                    style={styles.emptySubtitle}
                  >
                    Buat budget bulanan untuk memantau realisasi pengeluaran Anda.
                  </ThemedText>
                  <Pressable
                    onPress={() => router.push('/budgets/create')}
                    style={[styles.emptyCta, { backgroundColor: colors.text }]}
                  >
                    <ThemedText type="smallBold" style={{ color: colors.background }}>
                      Buat budget
                    </ThemedText>
                  </Pressable>
                </View>
              ) : (
                budgets.map((budget, idx) => (
                  <BudgetRow
                    key={budget.id}
                    budget={budget}
                    categoryName={
                      budget.category_id ? categoryMap[budget.category_id]?.name : undefined
                    }
                    showDivider={idx > 0}
                    onEdit={() => router.push(`/budgets/edit?id=${budget.id}`)}
                    onDelete={() => setDeletingId(budget.id)}
                  />
                ))
              )}
            </GlassCard>
          </View>
        </Animated.View>
      </ScrollView>

      <ConfirmModal
        visible={Boolean(deletingId)}
        title="Hapus budget?"
        description="Budget ini akan dihapus dari daftar pemantauan."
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
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.5 },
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
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.full,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    minHeight: 44,
  },
  monthStepBtn: {
    padding: Spacing.two,
  },
  monthLabel: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  chipsScroll: {
    gap: Spacing.two,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: Spacing.three - 2,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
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

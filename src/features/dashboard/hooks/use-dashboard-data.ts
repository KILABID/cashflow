import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { categoryApi, transactionApi, userApi } from '@/shared/api/client';
import type { Category, Transaction, TransactionSummary, User } from '@/shared/api/types';
import { getCurrentMonthRange } from '@/shared/utils/format';

export type PeriodMode = 'month' | 'all';

export function useDashboardData() {
  const [period, setPeriod] = useState<PeriodMode>('month');
  const [user, setUser] = useState<User | null>(null);
  const [summary, setSummary] = useState<TransactionSummary | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const monthRange = useMemo(() => getCurrentMonthRange(), []);

  const categoryMap = useMemo(() => {
    const map: Record<string, Category> = {};
    for (const cat of categories) {
      map[cat.id] = cat;
    }
    return map;
  }, [categories]);

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const summaryParams =
          period === 'month' ? { from: monthRange.from, to: monthRange.to } : undefined;

        const [userRes, summaryRes, txRes, catRes] = await Promise.all([
          userApi.me(),
          transactionApi.summary(summaryParams),
          transactionApi.list({ page: 1, limit: 5 }),
          categoryApi.list(),
        ]);

        if (userRes.data) setUser(userRes.data);
        if (summaryRes.data) setSummary(summaryRes.data);
        if (txRes.data) setRecentTransactions(txRes.data);
        if (catRes.data) setCategories(catRes.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat ringkasan keuangan');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [period, monthRange]
  );

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  const totalIncome = summary?.total_income ?? 0;
  const totalExpense = summary?.total_expense ?? 0;
  const netBalance = summary?.net ?? totalIncome - totalExpense;

  const topCategories = useMemo(() => {
    const items = summary?.by_category ?? [];
    return [...items].sort((a, b) => b.total - a.total).slice(0, 4);
  }, [summary]);

  const maxCategoryTotal = useMemo(() => {
    if (topCategories.length === 0) return 1;
    return Math.max(...topCategories.map((c) => c.total), 1);
  }, [topCategories]);

  return {
    period,
    setPeriod,
    user,
    summary,
    recentTransactions,
    categories,
    categoryMap,
    loading,
    refreshing,
    error,
    monthRange,
    totalIncome,
    totalExpense,
    netBalance,
    topCategories,
    maxCategoryTotal,
    loadDashboard,
  };
}

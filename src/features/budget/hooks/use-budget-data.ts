import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { budgetApi } from '@/features/budget/api';
import { categoryApi } from '@/shared/api/client';
import type { Budget, Category } from '@/shared/api/types';
import { toISODate } from '@/shared/utils/format';

export function getCurrentMonthYM(): string {
  return toISODate(new Date()).slice(0, 7);
}

export function useBudgetData() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [monthFilter, setMonthFilter] = useState<string>(getCurrentMonthYM());
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBudgets = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const [budgetRes, catRes] = await Promise.all([
          budgetApi.list({
            month: monthFilter || undefined,
            category_id: categoryFilter === 'all' ? undefined : categoryFilter,
          }),
          categoryApi.list(),
        ]);
        if (budgetRes.data) {
          setBudgets(budgetRes.data);
        }
        if (catRes.data) {
          setCategories(catRes.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat daftar budget');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [monthFilter, categoryFilter]
  );

  useFocusEffect(
    useCallback(() => {
      loadBudgets();
    }, [loadBudgets])
  );

  const categoryMap = useMemo(() => {
    const map: Record<string, Category> = {};
    for (const c of categories) {
      map[c.id] = c;
    }
    return map;
  }, [categories]);

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories]
  );

  const createBudget = useCallback(
    async (body: { category_id?: string | null; period_month: string; amount: number }) => {
      setError(null);
      const res = await budgetApi.create(body);
      const created = res.data;
      if (created) {
        setBudgets((prev) => [...prev, created]);
      }
      return created;
    },
    []
  );

  const updateBudget = useCallback(async (id: string, amount: number) => {
    setError(null);
    const res = await budgetApi.update(id, { amount });
    const updated = res.data;
    if (updated) {
      setBudgets((prev) => prev.map((b) => (b.id === id ? updated : b)));
    }
    return updated;
  }, []);

  const deleteBudget = useCallback(async (id: string) => {
    setError(null);
    await budgetApi.delete(id);
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  }, []);

  return {
    budgets,
    categories,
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
    createBudget,
    updateBudget,
    deleteBudget,
  };
}

import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { categoryApi, transactionApi } from '@/shared/api/client';
import type { Category, Transaction, TransactionType } from '@/shared/api/types';
import { getCurrentMonthRange, getDaysAgoISO, getTodayISO } from '@/shared/utils/format';

export type TypeFilter = 'all' | TransactionType;
export type DateRangePreset = 'all' | 'month' | '7days';

const PAGE_LIMIT = 15;

export function useTransactionsData() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [datePreset, setDatePreset] = useState<DateRangePreset>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState(false);

  const monthRange = useMemo(() => getCurrentMonthRange(), []);

  const categoryMap = useMemo(() => {
    const map: Record<string, Category> = {};
    for (const c of categories) {
      map[c.id] = c;
    }
    return map;
  }, [categories]);

  const visibleFilterCategories = useMemo(() => {
    if (typeFilter === 'all') return categories;
    return categories.filter((c) => c.type === typeFilter);
  }, [categories, typeFilter]);

  const loadData = useCallback(
    async (targetPage = page, isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        let from: string | undefined;
        let to: string | undefined;
        if (datePreset === 'month') {
          from = monthRange.from;
          to = monthRange.to;
        } else if (datePreset === '7days') {
          from = getDaysAgoISO(6);
          to = getTodayISO();
        }

        const [txRes, catRes] = await Promise.all([
          transactionApi.list({
            page: targetPage,
            limit: PAGE_LIMIT,
            type: typeFilter === 'all' ? undefined : typeFilter,
            category_id: categoryFilter === 'all' ? undefined : categoryFilter,
            from,
            to,
          }),
          categoryApi.list(),
        ]);

        if (txRes.data) setTransactions(txRes.data);
        if (txRes.meta) {
          setTotalPages(Math.max(1, txRes.meta.total_pages ?? 1));
          setTotalCount(txRes.meta.total ?? txRes.data?.length ?? 0);
        }
        if (catRes.data) setCategories(catRes.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat daftar transaksi');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, typeFilter, categoryFilter, datePreset, monthRange]
  );

  useFocusEffect(
    useCallback(() => {
      loadData(page);
    }, [loadData, page])
  );

  const selectType = (nextType: TypeFilter) => {
    setTypeFilter(nextType);
    setCategoryFilter('all');
    setPage(1);
  };

  const selectCategory = (catId: string) => {
    setCategoryFilter(catId);
    setPage(1);
  };

  const selectDatePreset = (preset: DateRangePreset) => {
    setDatePreset(preset);
    setPage(1);
  };

  const confirmDelete = async () => {
    if (!deletingTx) return;
    setDeleting(true);
    try {
      await transactionApi.delete(deletingTx.id);
      setDeletingTx(null);
      await loadData(page, true);
    } catch {
      setDeletingTx(null);
    } finally {
      setDeleting(false);
    }
  };

  return {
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
  };
}

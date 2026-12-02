import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { recurringApi, type RecurringTransaction } from '@/features/recurring/api';
import { categoryApi } from '@/shared/api/client';
import type { Category, TransactionType } from '@/shared/api/types';

export type RecurringTypeFilter = 'all' | TransactionType;
export type RecurringStatusFilter = 'all' | 'active' | 'paused';

export function useRecurringData() {
  const [items, setItems] = useState<RecurringTransaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [typeFilter, setTypeFilter] = useState<RecurringTypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<RecurringStatusFilter>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadRecurring = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const isActive =
          statusFilter === 'all' ? undefined : statusFilter === 'active';
        const [recRes, catRes] = await Promise.all([
          recurringApi.list({
            type: typeFilter === 'all' ? undefined : typeFilter,
            is_active: isActive,
          }),
          categoryApi.list(),
        ]);
        if (recRes.data) setItems(recRes.data);
        if (catRes.data) setCategories(catRes.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat transaksi berulang');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [typeFilter, statusFilter]
  );

  useFocusEffect(
    useCallback(() => {
      loadRecurring();
    }, [loadRecurring])
  );

  const categoryMap = useMemo(() => {
    const map: Record<string, Category> = {};
    for (const c of categories) {
      map[c.id] = c;
    }
    return map;
  }, [categories]);

  const togglePauseResume = useCallback(async (item: RecurringTransaction) => {
    setTogglingId(item.id);
    setError(null);
    try {
      const res = item.is_active
        ? await recurringApi.pause(item.id)
        : await recurringApi.resume(item.id);
      const updated = res.data;
      if (updated) {
        setItems((prev) => prev.map((r) => (r.id === item.id ? updated : r)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah status jadwal');
    } finally {
      setTogglingId(null);
    }
  }, []);

  const deleteRecurring = useCallback(async (id: string) => {
    setError(null);
    await recurringApi.delete(id);
    setItems((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return {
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
  };
}

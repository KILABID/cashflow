import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { ApiErrorClass, categoryApi } from '@/shared/api/client';
import type { Category, TransactionType } from '@/shared/api/types';

export type CategoryFilterTab = 'all' | TransactionType;

export function useCategoriesData() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState<CategoryFilterTab>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [deletingTarget, setDeletingTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadCategories = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await categoryApi.list();
      if (res.data) {
        setCategories(res.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar kategori');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadCategories();
    }, [loadCategories])
  );

  const filteredCategories = useMemo(() => {
    if (filter === 'all') return categories;
    return categories.filter((c) => c.type === filter);
  }, [categories, filter]);

  const userCategories = useMemo(
    () => filteredCategories.filter((c) => !c.is_system),
    [filteredCategories]
  );

  const systemCategories = useMemo(
    () => filteredCategories.filter((c) => c.is_system),
    [filteredCategories]
  );

  const requestDelete = (cat: Category) => {
    setDeleteError(null);
    setDeletingTarget(cat);
  };

  const confirmDelete = async () => {
    if (!deletingTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await categoryApi.delete(deletingTarget.id);
      setDeletingTarget(null);
      await loadCategories(true);
    } catch (err) {
      if (err instanceof ApiErrorClass && (err.status === 409 || err.code === 'CONFLICT')) {
        setDeleteError(
          'Kategori masih memiliki transaksi aktif sehingga tidak dapat dihapus.'
        );
      } else {
        setDeleteError(err instanceof Error ? err.message : 'Gagal menghapus kategori');
      }
    } finally {
      setDeleting(false);
    }
  };

  return {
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
  };
}

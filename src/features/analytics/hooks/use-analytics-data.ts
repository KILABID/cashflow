import { useCallback, useState } from 'react';

import { analyticsApi } from '@/features/analytics/api';
import type {
  DashboardResponse,
  MonthlyChartResponse,
  PredictionResponse,
  SuggestionsResponse,
} from '@/shared/api/types';

export function useAnalyticsData() {
  const [chartData, setChartData] = useState<MonthlyChartResponse | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [suggestions, setSuggestions] = useState<SuggestionsResponse | null>(null);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMonthlyChart = useCallback(
    async (params?: {
      year?: number;
      months?: number;
      breakdown_month?: string;
    }) => {
      setError(null);
      try {
        const res = await analyticsApi.monthlyChart(params);
        if (res.data) {
          setChartData(res.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat chart bulanan');
      }
    },
    []
  );

  const loadPrediction = useCallback(async () => {
    setError(null);
    try {
      const res = await analyticsApi.prediction();
      if (res.data) {
        setPrediction(res.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat prediksi');
    }
  }, []);

  const loadSuggestions = useCallback(
    async (month?: string) => {
      setError(null);
      try {
        const res = await analyticsApi.suggestions({ month });
        if (res.data) {
          setSuggestions(res.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat rekomendasi');
      }
    },
    []
  );

  const loadDashboard = useCallback(
    async (month?: string) => {
      if (month) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const res = await analyticsApi.dashboard({ month });
        if (res.data) {
          setDashboard(res.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat dashboard');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  const loadAll = useCallback(
    async (params?: {
      year?: number;
      months?: number;
      breakdown_month?: string;
      month?: string;
    }) => {
      setError(null);
      try {
        const [chartRes, predictionRes, suggestionsRes, dashboardRes] =
          await Promise.allSettled([
            analyticsApi.monthlyChart(params),
            analyticsApi.prediction(),
            analyticsApi.suggestions({ month: params?.month }),
            analyticsApi.dashboard({ month: params?.month }),
          ]);

        if (chartRes.status === 'fulfilled' && chartRes.value.data) {
          setChartData(chartRes.value.data);
        }
        if (predictionRes.status === 'fulfilled' && predictionRes.value.data) {
          setPrediction(predictionRes.value.data);
        }
        if (suggestionsRes.status === 'fulfilled' && suggestionsRes.value.data) {
          setSuggestions(suggestionsRes.value.data);
        }
        if (dashboardRes.status === 'fulfilled' && dashboardRes.value.data) {
          setDashboard(dashboardRes.value.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat data analitik');
      }
    },
    []
  );

  return {
    chartData,
    prediction,
    suggestions,
    dashboard,
    loading,
    refreshing,
    error,
    loadMonthlyChart,
    loadPrediction,
    loadSuggestions,
    loadDashboard,
    loadAll,
  };
}

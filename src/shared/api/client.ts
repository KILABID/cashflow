import { deleteStorageItem, getStorageItem, setStorageItem } from '@/shared/session/kv-storage';
import {
  ApiError,
  ApiResponse,
  Budget,
  BudgetCreateInput,
  BudgetUpdateInput,
  Category,
  DashboardResponse,
  MonthlyChartResponse,
  PaymentMethod,
  PredictionResponse,
  RecurringCreateInput,
  RecurringTransaction,
  RecurringUpdateInput,
  SuggestionsResponse,
  Transaction,
  TransactionSummary,
  TransactionType,
  User,
} from './types';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080';
const TOKEN_KEY = 'cashflow_access_token';
const EXPIRY_KEY = 'cashflow_token_expiry';

export class ApiErrorClass extends Error {
  code: string;
  status: number;
  details?: ApiError['details'];

  constructor(message: string, code: string, status: number, details?: ApiError['details']) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

async function parseResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const contentType = response.headers.get('content-type') ?? '';
  const body: ApiResponse<T> = contentType.includes('application/json')
    ? ((await response.json()) as ApiResponse<T>)
    : { success: false, error: { code: 'INTERNAL_ERROR', message: 'Unexpected response' } };

  if (!response.ok) {
    const err = body.error ?? {
      code: 'ERROR',
      message: `Request failed with status ${response.status}`,
    };
    throw new ApiErrorClass(err.message, err.code, response.status, err.details);
  }

  return body;
}

function buildQueryString(params?: Record<string, string | number | undefined>): string {
  if (!params) return '';
  const search = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined) search.set(key, String(val));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getStoredToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}/api/v1${path}`, {
    ...options,
    headers,
  });

  return parseResponse<T>(response);
}

let storedToken: string | null = null;

export async function initAuth() {
  const token = await getStorageItem(TOKEN_KEY);
  const expiry = await getStorageItem(EXPIRY_KEY);
  storedToken = token && expiry && Date.now() < parseInt(expiry, 10) ? token : null;
}

export async function setStoredToken(token: string | null) {
  storedToken = token;
  if (token) {
    await setStorageItem(TOKEN_KEY, token);
  } else {
    await deleteStorageItem(TOKEN_KEY);
  }
}

export function getStoredToken(): string | null {
  return storedToken;
}

export async function clearStoredToken() {
  storedToken = null;
  await deleteStorageItem(TOKEN_KEY);
}

interface AuthSessionData {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export const authApi = {
  register: (body: { email: string; name: string; password: string; timezone?: string }) =>
    apiRequest<AuthSessionData>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    apiRequest<AuthSessionData>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  refresh: (body: { refresh_token: string }) =>
    apiRequest<Omit<AuthSessionData, 'user'>>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  logout: (body: { refresh_token: string }) =>
    apiRequest('/auth/logout', { method: 'POST', body: JSON.stringify(body) }),
};

export const userApi = {
  me: () => apiRequest<User>('/users/me'),

  update: (body: { name?: string; timezone?: string }) =>
    apiRequest<User>('/users/me', { method: 'PATCH', body: JSON.stringify(body) }),

  changePassword: (body: { current_password: string; new_password: string }) =>
    apiRequest('/users/me/password', { method: 'PUT', body: JSON.stringify(body) }),
};

export const categoryApi = {
  list: () => apiRequest<Category[]>('/categories'),

  create: (body: {
    name: string;
    type: TransactionType;
    icon?: string;
    color?: string;
    is_essential?: boolean;
  }) => apiRequest<Category>('/categories', { method: 'POST', body: JSON.stringify(body) }),

  get: (id: string) => apiRequest<Category>(`/categories/${id}`),

  update: (
    id: string,
    body: { name?: string; icon?: string; color?: string; is_essential?: boolean }
  ) =>
    apiRequest<Category>(`/categories/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),

  delete: (id: string) => apiRequest(`/categories/${id}`, { method: 'DELETE' }),
};

export const transactionApi = {
  list: (params?: {
    page?: number;
    limit?: number;
    type?: TransactionType;
    category_id?: string;
    from?: string;
    to?: string;
  }) => apiRequest<Transaction[]>(`/transactions${buildQueryString(params)}`),

  create: (body: {
    type: TransactionType;
    category_id: string;
    amount: number;
    occurred_at: string;
    description?: string;
    merchant?: string;
    payment_method?: PaymentMethod;
  }) => apiRequest<Transaction>('/transactions', { method: 'POST', body: JSON.stringify(body) }),

  get: (id: string) => apiRequest<Transaction>(`/transactions/${id}`),

  update: (
    id: string,
    body: {
      type?: TransactionType;
      category_id?: string;
      amount?: number;
      occurred_at?: string;
      description?: string;
      merchant?: string;
      payment_method?: PaymentMethod;
    }
  ) =>
    apiRequest<Transaction>(`/transactions/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),

  delete: (id: string) => apiRequest(`/transactions/${id}`, { method: 'DELETE' }),

  summary: (params?: { from?: string; to?: string }) =>
    apiRequest<TransactionSummary>(`/transactions/summary${buildQueryString(params)}`),
};

export const budgetApi = {
  list: (params?: {
    month?: string;
    category_id?: string;
  }) => apiRequest<Budget[]>(`/budgets${buildQueryString(params)}`),

  create: (body: BudgetCreateInput) =>
    apiRequest<Budget>('/budgets', { method: 'POST', body: JSON.stringify(body) }),

  get: (id: string) => apiRequest<Budget>(`/budgets/${id}`),

  update: (id: string, body: BudgetUpdateInput) =>
    apiRequest<Budget>(`/budgets/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),

  delete: (id: string) => apiRequest(`/budgets/${id}`, { method: 'DELETE' }),
};

export const recurringApi = {
  list: (params?: { is_active?: boolean; type?: TransactionType }) =>
    apiRequest<RecurringTransaction[]>(
      `/recurring-transactions${buildQueryString(
        params
          ? {
              is_active: params.is_active === undefined ? undefined : String(params.is_active),
              type: params.type,
            }
          : undefined
      )}`
    ),

  create: (body: RecurringCreateInput) =>
    apiRequest<RecurringTransaction>('/recurring-transactions', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  get: (id: string) => apiRequest<RecurringTransaction>(`/recurring-transactions/${id}`),

  update: (id: string, body: RecurringUpdateInput) =>
    apiRequest<RecurringTransaction>(`/recurring-transactions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  delete: (id: string) =>
    apiRequest(`/recurring-transactions/${id}`, { method: 'DELETE' }),

  pause: (id: string) =>
    apiRequest<RecurringTransaction>(`/recurring-transactions/${id}/pause`, {
      method: 'POST',
    }),

  resume: (id: string) =>
    apiRequest<RecurringTransaction>(`/recurring-transactions/${id}/resume`, {
      method: 'POST',
    }),

  upcoming: (params?: { days?: number }) =>
    apiRequest<RecurringTransaction[]>(
      `/recurring-transactions/upcoming${buildQueryString(params)}`
    ),
};

export const analyticsApi = {
  monthlyChart: (params?: {
    year?: number;
    months?: number;
    breakdown_month?: string;
  }) =>
    apiRequest<MonthlyChartResponse>(
      `/analytics/monthly-chart${buildQueryString(params)}`
    ),

  prediction: () => apiRequest<PredictionResponse>('/analytics/prediction'),

  suggestions: (params?: { month?: string }) =>
    apiRequest<SuggestionsResponse>(
      `/analytics/suggestions${buildQueryString(params)}`
    ),

  dashboard: (params?: { month?: string }) =>
    apiRequest<DashboardResponse>(
      `/analytics/dashboard${buildQueryString(params)}`
    ),
};

export interface ApiError {
  code: string;
  message: string;
  details?: { field: string; message: string }[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    total_pages?: number;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export type TransactionType = 'income' | 'expense';

export type PaymentMethod =
  | 'cash'
  | 'debit_card'
  | 'credit_card'
  | 'e_wallet'
  | 'bank_transfer'
  | 'other';

export interface Category {
  id: string;
  user_id: string | null;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  is_essential: boolean;
  is_system: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string;
  type: TransactionType;
  amount: number;
  occurred_at: string;
  description: string | null;
  merchant: string | null;
  payment_method: PaymentMethod | string;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface CategorySummaryItem {
  category_id: string;
  category_name: string;
  type: TransactionType;
  total: number;
  count: number;
}

export interface TransactionSummary {
  total_income: number;
  total_expense: number;
  net: number;
  by_category?: CategorySummaryItem[];
}

export interface Budget {
  id: string;
  user_id: string;
  category_id: string | null;
  period_month: string;
  amount: number;
  spent_amount: number;
  remaining_amount: number;
  percentage_used: number;
  is_overbudget: boolean;
  created_at?: string;
  updated_at?: string;
}

export type BudgetCreateInput = {
  category_id?: string | null;
  period_month: string;
  amount: number;
};

export type BudgetUpdateInput = {
  amount?: number;
};

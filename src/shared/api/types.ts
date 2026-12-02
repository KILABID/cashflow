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

export interface MonthlyChartPoint {
  month: string;
  income: number;
  expense: number;
  net: number;
}

export interface MonthlyChartBreakdownItem {
  category_id: string;
  category_name: string;
  is_essential: boolean;
  total: number;
  percentage: number;
}

export interface MonthlyChartResponse {
  months: MonthlyChartPoint[];
  breakdown_month: string;
  category_breakdown: MonthlyChartBreakdownItem[];
}

export interface PredictionResponse {
  target_month: string;
  predicted_amount: number;
  confidence: 'high' | 'medium' | 'low';
  method: string;
  based_on_months: number;
  mape?: number;
}

export interface SuggestionItem {
  rule: string;
  category_id?: string;
  category_name?: string;
  reason: string;
  severity: 'high' | 'medium' | 'low';
  potential_saving: number;
  evidence: Record<string, unknown>;
}

export interface SuggestionsResponse {
  month: string;
  suggestions: SuggestionItem[];
}

export interface DashboardResponse {
  current_month: {
    month: string;
    total_income: number;
    total_expense: number;
    net: number;
  };
  budgets: {
    count: number;
    overbudget_count: number;
    total_budgeted: number;
    total_spent: number;
  };
  upcoming_recurring: {
    count: number;
    total_amount: number;
    items: {
      id: string;
      category_name: string;
      amount: number;
      next_run_at: string;
    }[];
  };
  prediction: PredictionResponse;
  top_suggestions: SuggestionItem[];
}

export type RecurringFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface RecurringTransaction {
  id: string;
  user_id: string;
  category_id: string;
  type: TransactionType;
  amount: number;
  description: string | null;
  merchant: string | null;
  payment_method: PaymentMethod | string;
  frequency: RecurringFrequency;
  interval_count: number;
  start_date: string;
  end_date: string | null;
  next_run_at: string;
  auto_create: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RecurringCreateInput {
  category_id: string;
  type: TransactionType;
  amount: number;
  frequency: RecurringFrequency;
  interval_count?: number;
  start_date: string;
  end_date?: string | null;
  description?: string;
  merchant?: string;
  payment_method?: PaymentMethod;
  auto_create?: boolean;
}

export type RecurringUpdateInput = Partial<RecurringCreateInput>;

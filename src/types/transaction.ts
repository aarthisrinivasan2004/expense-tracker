export type TransactionType = 'income' | 'expense';

export type IncomeCategory =
  | 'Salary'
  | 'Freelance'
  | 'Business'
  | 'Investment'
  | 'Rental Income'
  | 'Other';

export type ExpenseCategory =
  | 'Food & Dining'
  | 'Shopping'
  | 'Transportation'
  | 'Entertainment'
  | 'Healthcare'
  | 'Education'
  | 'Bills & Utilities'
  | 'Travel'
  | 'Groceries'
  | 'Food'
  | 'Transport'
  | 'Electricity'
  | 'Other';

export type TransactionCategory = IncomeCategory | ExpenseCategory;

export type PaymentMethod =
  | 'Cash'
  | 'Bank Transfer'
  | 'UPI'
  | 'Credit Card'
  | 'Debit Card'
  | 'Other';

export type OverviewPeriod = 'weekly' | 'monthly' | 'yearly';

export interface Transaction {
  id: string;
  title: string;
  category: TransactionCategory;
  type: TransactionType;
  amount: number;
  date: string; // ISO date string
  note?: string;
  paymentMethod?: PaymentMethod;
  createdAt?: string;
}

export interface FinancialSummary {
  totalBalance: number;
  availableBalance: number;
  totalIncome: number;
  totalExpenses: number;
}

export interface ChartBucket {
  label: string;
  income: number;
  expense: number;
}

export interface ExpenseOverviewData {
  period: OverviewPeriod;
  buckets: ChartBucket[];
  totalIncome: number;
  totalExpense: number;
  savingsRatePercent: number;
  trendDirection: 'up' | 'down' | 'neutral';
  trendLabel: string;
}

export type TransactionTypeFilter = 'all' | 'income' | 'expense';

export type TransactionDateFilter =
  | 'all'
  | 'today'
  | 'this_week'
  | 'this_month'
  | 'this_year'
  | 'custom';

export type TransactionSortBy = 'newest' | 'oldest' | 'highest' | 'lowest';

export interface TransactionFilterState {
  searchQuery: string;
  type: TransactionTypeFilter;
  dateFilter: TransactionDateFilter;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  category: string; // 'All' or category name
  paymentMethod: PaymentMethod | 'All';
  sortBy: TransactionSortBy;
}

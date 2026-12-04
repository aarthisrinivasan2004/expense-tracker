import { ExpenseCategory, PaymentMethod } from '@/types/transaction';

export interface ExpenseRecord {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // ISO date string
  paymentMethod: PaymentMethod;
  description?: string;
  createdAt: string;
}

export interface ExpenseFormValues {
  title: string;
  amount: string;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  description: string;
}

export interface ExpensePayload {
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // ISO date string
  paymentMethod: PaymentMethod;
  description?: string;
}

export type ExpenseDateFilter = 'all' | 'this_month' | 'last_30_days' | 'this_year';

export interface ExpenseCategorySummary {
  category: ExpenseCategory;
  total: number;
  count: number;
  percentage: number;
}

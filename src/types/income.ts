import { IncomeCategory, PaymentMethod } from '@/types/transaction';

export interface IncomeRecord {
  id: string;
  title: string;
  amount: number;
  category: IncomeCategory;
  date: string; // ISO date string
  paymentMethod: PaymentMethod;
  description?: string;
  createdAt: string;
}

export interface IncomeFormValues {
  title: string;
  amount: string;
  category: IncomeCategory;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  description: string;
}

export interface IncomePayload {
  title: string;
  amount: number;
  category: IncomeCategory;
  date: string; // ISO date string
  paymentMethod: PaymentMethod;
  description?: string;
}

export type IncomeDateFilter = 'all' | 'this_month' | 'last_30_days' | 'this_year';

export interface IncomeCategorySummary {
  category: IncomeCategory;
  total: number;
  count: number;
  percentage: number;
}

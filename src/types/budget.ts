import { ExpenseCategory, Transaction } from '@/types/transaction';

export type BudgetPeriodType = 'monthly' | 'weekly' | 'custom';

export type BudgetPeriodFilter = 'active' | 'all' | 'past';

export type BudgetAlertSeverity =
  | 'info'
  | 'warning'
  | 'critical'
  | 'reached'
  | 'exceeded';

export interface BudgetRecord {
  id: string;
  name: string;
  amount: number;
  type: BudgetPeriodType;
  categoryId?: ExpenseCategory; // undefined means overall budget
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  alertThresholds: number[]; // e.g. [50, 75, 90, 100]
  triggeredThresholds?: number[];
  createdAt: string;
  updatedAt: string;
}

export interface BudgetPayload {
  name: string;
  amount: number;
  type: BudgetPeriodType;
  categoryId?: ExpenseCategory;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  alertThresholds: number[];
}

export interface BudgetFormValues {
  name: string;
  amount: string;
  type: BudgetPeriodType;
  categoryId?: ExpenseCategory;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  alertThresholds: number[];
}

export interface BudgetProgress {
  budget: BudgetRecord;
  spent: number;
  remaining: number;
  usagePercent: number;
  isExceeded: boolean;
  eligibleTransactions: Transaction[];
}

export interface OverallBudgetSummary {
  totalBudget: number;
  totalSpent: number;
  remainingBudget: number;
  usagePercent: number;
  activeCount: number;
}

export interface CategoryBudgetView {
  category: ExpenseCategory;
  budget?: BudgetRecord;
  limit: number;
  spent: number;
  remaining: number;
  usagePercent: number;
}

export interface BudgetAlertItem {
  id: string;
  budgetId: string;
  budgetName: string;
  categoryId?: ExpenseCategory;
  threshold: number;
  usagePercent: number;
  spent: number;
  limit: number;
  severity: BudgetAlertSeverity;
  title: string;
  message: string;
}

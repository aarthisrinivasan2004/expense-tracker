import { BudgetProgress, OverallBudgetSummary } from '@/types/budget';
import { Transaction } from '@/types/transaction';

export type AnalyticsDateRangePreset =
  | 'this_week'
  | 'this_month'
  | 'last_month'
  | 'last_3_months'
  | 'this_year'
  | 'custom';

export type ComparisonGranularity = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type ReportPeriodType =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'custom';

export interface DateRangeBounds {
  start: Date;
  end: Date;
  daysCount: number;
  label: string;
}

export interface AnalyticsSummary {
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  averageDailySpending: number;
  highestSpendingCategory: string | null;
  highestSpendingAmount: number;
  transactionCount: number;
}

export interface ComparisonBucket {
  key: string;
  label: string;
  income: number;
  expense: number;
  net: number;
}

export interface CategoryExpenseSlice {
  category: string;
  amount: number;
  percentage: number;
  count: number;
  color: string;
  bg: string;
  transactions: Transaction[];
}

export interface SpendingTrendMetrics {
  weeklySpending: number;
  monthlySpending: number;
  previousPeriodSpending: number;
  currentPeriodSpending: number;
  periodChangePercent: number;
  trendDirection: 'up' | 'down' | 'flat';
  averageDailySpending: number;
  highestSpendingDay: { dateLabel: string; amount: number } | null;
  lowestSpendingDay: { dateLabel: string; amount: number } | null;
}

export interface BudgetComparisonSummary {
  overall: OverallBudgetSummary;
  categoryBudgets: BudgetProgress[];
  exceededCategories: BudgetProgress[];
}

export interface IncomeBreakdownItem {
  label: string;
  amount: number;
  percentage: number;
  count: number;
  color: string;
}

export interface IncomeAnalysisSummary {
  totalIncome: number;
  byCategory: IncomeBreakdownItem[];
  byPaymentMethod: IncomeBreakdownItem[];
  monthlyTrend: { label: string; amount: number }[];
  highestSource: { name: string; amount: number } | null;
  averageMonthlyIncome: number;
}

export interface FinancialReportData {
  title: string;
  periodType: ReportPeriodType;
  dateRangeLabel: string;
  generatedAt: string;
  summary: AnalyticsSummary;
  expenseBreakdown: CategoryExpenseSlice[];
  incomeBreakdown: IncomeBreakdownItem[];
  budgetSummary: OverallBudgetSummary;
  transactions: Transaction[];
}

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  calculateAnalyticsSummary,
  calculateSpendingTrends,
  filterTransactionsByRange,
  resolveDateRange,
} from '@/services/analyticsService';
import { calculateOverallBudgetSummary } from '@/services/budgetCalculationService';
import { formatINR } from '@/services/transactionService';
import { BudgetRecord } from '@/types/budget';
import {
  CreateNotificationInput,
  SpendlyNotification,
} from '@/types/notification';
import { Transaction } from '@/types/transaction';

const STORAGE_KEY = 'spendly_notifications_v1';

async function readStoredNotifications(): Promise<SpendlyNotification[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as SpendlyNotification[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeStoredNotifications(
  items: SpendlyNotification[]
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function formatRelativeTimestamp(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function buildWeeklySummaryNotification(
  transactions: Transaction[]
): CreateNotificationInput {
  const weekRange = resolveDateRange('this_week');
  const weekTxns = filterTransactionsByRange(transactions, weekRange);
  const summary = calculateAnalyticsSummary(weekTxns, weekRange);
  const trends = calculateSpendingTrends(transactions, weekRange);

  const now = new Date();
  const weekKey = `${now.getFullYear()}_w_${Math.ceil(now.getDate() / 7)}_${now.getMonth()}`;

  let comparisonText = 'No spending recorded last week to compare.';
  if (trends.previousPeriodSpending > 0) {
    if (trends.periodChangePercent < 0) {
      comparisonText = `You spent ${Math.abs(trends.periodChangePercent)}% less this week compared to last week.`;
    } else if (trends.periodChangePercent > 0) {
      comparisonText = `You spent ${Math.abs(trends.periodChangePercent)}% more this week compared to last week.`;
    } else {
      comparisonText = 'Your spending matched last week.';
    }
  }

  const topCat = summary.highestSpendingCategory
    ? ` Top category: ${summary.highestSpendingCategory}.`
    : '';

  return {
    title: 'Weekly Spending Summary',
    message: `Income: ${formatINR(summary.totalIncome)} • Expenses: ${formatINR(summary.totalExpenses)} • Net: ${formatINR(summary.netSavings)}. ${comparisonText}${topCat}`,
    type: 'weekly_summary',
    dedupKey: `weekly_${weekKey}`,
  };
}

export function buildMonthlySummaryNotification(
  transactions: Transaction[],
  budgets: BudgetRecord[]
): CreateNotificationInput {
  const monthRange = resolveDateRange('this_month');
  const monthTxns = filterTransactionsByRange(transactions, monthRange);
  const summary = calculateAnalyticsSummary(monthTxns, monthRange);
  const budgetSummary = calculateOverallBudgetSummary(budgets, transactions);

  const now = new Date();
  const monthKey = `${now.getFullYear()}_${now.getMonth() + 1}`;
  const topCat = summary.highestSpendingCategory
    ? ` Top category: ${summary.highestSpendingCategory}.`
    : '';

  return {
    title: `Monthly Financial Report (${monthRange.label})`,
    message: `Income: ${formatINR(summary.totalIncome)} • Expenses: ${formatINR(summary.totalExpenses)} • Savings: ${formatINR(summary.netSavings)} (${summary.savingsRate}%). Budget used: ${budgetSummary.usagePercent}%.${topCat}`,
    type: 'monthly_summary',
    dedupKey: `monthly_${monthKey}`,
  };
}

export const notificationService = {
  async getNotifications(): Promise<SpendlyNotification[]> {
    const items = await readStoredNotifications();
    return items.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async addNotification(
    input: CreateNotificationInput
  ): Promise<SpendlyNotification | null> {
    const existing = await readStoredNotifications();
    if (
      input.dedupKey &&
      existing.some((item) => item.dedupKey === input.dedupKey)
    ) {
      return null;
    }

    const created: SpendlyNotification = {
      ...input,
      id: `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    const next = [created, ...existing];
    await writeStoredNotifications(next);
    return created;
  },

  async markAsRead(id: string): Promise<void> {
    const existing = await readStoredNotifications();
    const next = existing.map((item) =>
      item.id === id ? { ...item, isRead: true } : item
    );
    await writeStoredNotifications(next);
  },

  async markAllAsRead(): Promise<void> {
    const existing = await readStoredNotifications();
    const next = existing.map((item) => ({ ...item, isRead: true }));
    await writeStoredNotifications(next);
  },

  async deleteNotification(id: string): Promise<void> {
    const existing = await readStoredNotifications();
    const next = existing.filter((item) => item.id !== id);
    await writeStoredNotifications(next);
  },

  async clearAllNotifications(): Promise<void> {
    await writeStoredNotifications([]);
  },

  async replaceAllNotifications(items: SpendlyNotification[]): Promise<void> {
    await writeStoredNotifications(items);
  },
};

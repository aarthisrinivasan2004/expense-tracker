import {
  EXPENSE_CATEGORIES,
  normalizeExpenseCategory,
} from '@/constants/expenseCategories';
import {
  BudgetAlertItem,
  BudgetAlertSeverity,
  BudgetProgress,
  BudgetRecord,
  CategoryBudgetView,
  OverallBudgetSummary,
} from '@/types/budget';
import { Transaction } from '@/types/transaction';

function startOfDay(dateInput: string | Date): Date {
  const d = new Date(dateInput);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

function endOfDay(dateInput: string | Date): Date {
  const d = new Date(dateInput);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

export function isBudgetActive(
  budget: BudgetRecord,
  referenceDate = new Date()
): boolean {
  const start = startOfDay(budget.startDate);
  const end = endOfDay(budget.endDate);
  return referenceDate >= start && referenceDate <= end;
}

export function isBudgetPast(
  budget: BudgetRecord,
  referenceDate = new Date()
): boolean {
  const end = endOfDay(budget.endDate);
  return referenceDate > end;
}

export function getEligibleExpensesForBudget(
  budget: BudgetRecord,
  transactions: Transaction[]
): Transaction[] {
  const start = startOfDay(budget.startDate);
  const end = endOfDay(budget.endDate);
  const seenIds = new Set<string>();

  return transactions
    .filter((txn) => {
      if (txn.type !== 'expense') return false;
      if (!Number.isFinite(txn.amount) || txn.amount <= 0) return false;
      if (seenIds.has(txn.id)) return false;

      const txnDate = new Date(txn.date);
      if (txnDate < start || txnDate > end) return false;

      if (budget.categoryId) {
        const normalized = normalizeExpenseCategory(txn.category);
        if (normalized !== budget.categoryId) return false;
      }

      seenIds.add(txn.id);
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function calculateBudgetProgress(
  budget: BudgetRecord,
  transactions: Transaction[]
): BudgetProgress {
  const eligibleTransactions = getEligibleExpensesForBudget(budget, transactions);
  const spent = eligibleTransactions.reduce((sum, t) => sum + t.amount, 0);
  const limit = Number.isFinite(budget.amount) && budget.amount > 0 ? budget.amount : 0;
  const remaining = limit - spent;
  const usagePercent = limit > 0 ? Math.round((spent / limit) * 100) : 0;

  return {
    budget,
    spent,
    remaining,
    usagePercent,
    isExceeded: limit > 0 && spent > limit,
    eligibleTransactions,
  };
}

export function calculateOverallBudgetSummary(
  budgets: BudgetRecord[],
  transactions: Transaction[]
): OverallBudgetSummary {
  const activeBudgets = budgets.filter((b) => isBudgetActive(b));
  if (activeBudgets.length === 0) {
    return {
      totalBudget: 0,
      totalSpent: 0,
      remainingBudget: 0,
      usagePercent: 0,
      activeCount: 0,
    };
  }

  const overallBudgets = activeBudgets.filter((b) => !b.categoryId);
  const targetBudgets =
    overallBudgets.length > 0 ? overallBudgets : activeBudgets;

  const totalBudget = targetBudgets.reduce(
    (sum, b) => sum + (b.amount > 0 ? b.amount : 0),
    0
  );

  // Deduplicate eligible expenses by ID so no expense is ever counted twice
  const uniqueExpenseMap = new Map<string, number>();
  for (const b of targetBudgets) {
    const eligible = getEligibleExpensesForBudget(b, transactions);
    for (const txn of eligible) {
      if (!uniqueExpenseMap.has(txn.id)) {
        uniqueExpenseMap.set(txn.id, txn.amount);
      }
    }
  }

  let totalSpent = 0;
  uniqueExpenseMap.forEach((amount) => {
    totalSpent += amount;
  });

  const remainingBudget = totalBudget - totalSpent;
  const usagePercent =
    totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  return {
    totalBudget,
    totalSpent,
    remainingBudget,
    usagePercent,
    activeCount: activeBudgets.length,
  };
}

export function buildCategoryBudgetViews(
  budgets: BudgetRecord[],
  transactions: Transaction[]
): CategoryBudgetView[] {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const monthEnd = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
    23,
    59,
    59,
    999
  );

  const activeCategoryBudgets = budgets.filter(
    (b) => b.categoryId && isBudgetActive(b, now)
  );

  return EXPENSE_CATEGORIES.map((cat) => {
    const budget = activeCategoryBudgets.find((b) => b.categoryId === cat.value);

    if (budget) {
      const progress = calculateBudgetProgress(budget, transactions);
      return {
        category: cat.value,
        budget,
        limit: budget.amount,
        spent: progress.spent,
        remaining: progress.remaining,
        usagePercent: progress.usagePercent,
      };
    }

    // No explicit category budget yet — calculate current month's spending for visibility
    const spent = transactions.reduce((sum, txn) => {
      if (txn.type !== 'expense') return sum;
      if (normalizeExpenseCategory(txn.category) !== cat.value) return sum;
      const d = new Date(txn.date);
      if (d < monthStart || d > monthEnd) return sum;
      return sum + txn.amount;
    }, 0);

    return {
      category: cat.value,
      budget: undefined,
      limit: 0,
      spent,
      remaining: 0,
      usagePercent: 0,
    };
  });
}

function getSeverityForThreshold(
  usagePercent: number,
  threshold: number
): { severity: BudgetAlertSeverity; title: string; message: string } {
  if (usagePercent > 100) {
    return {
      severity: 'exceeded',
      title: 'Budget Exceeded',
      message: `Spending has reached ${usagePercent}% of the budget limit.`,
    };
  }
  if (threshold >= 100) {
    return {
      severity: 'reached',
      title: '100% Budget Reached',
      message: 'You have reached 100% of your budget limit.',
    };
  }
  if (threshold >= 90) {
    return {
      severity: 'critical',
      title: '90% Nearly Exhausted',
      message: `You have used ${usagePercent}% of this budget.`,
    };
  }
  if (threshold >= 75) {
    return {
      severity: 'warning',
      title: '75% Approaching Limit',
      message: `You have used ${usagePercent}% of this budget.`,
    };
  }
  return {
    severity: 'info',
    title: '50% Budget Update',
    message: `You have used ${usagePercent}% of this budget.`,
  };
}

export function evaluateBudgetAlerts(
  budgets: BudgetRecord[],
  transactions: Transaction[]
): BudgetAlertItem[] {
  const activeBudgets = budgets.filter((b) => isBudgetActive(b));
  const alerts: BudgetAlertItem[] = [];
  const seenKeys = new Set<string>();

  for (const budget of activeBudgets) {
    const progress = calculateBudgetProgress(budget, transactions);
    if (progress.usagePercent <= 0 || budget.amount <= 0) continue;

    const sortedThresholds = [...budget.alertThresholds].sort((a, b) => b - a);
    const highestReached = sortedThresholds.find(
      (t) => progress.usagePercent >= t
    );

    if (highestReached === undefined) continue;

    const dedupKey = `${budget.id}_${highestReached}_${budget.startDate}_${budget.endDate}`;
    if (seenKeys.has(dedupKey)) continue;
    seenKeys.add(dedupKey);

    const meta = getSeverityForThreshold(progress.usagePercent, highestReached);
    alerts.push({
      id: dedupKey,
      budgetId: budget.id,
      budgetName: budget.name,
      categoryId: budget.categoryId,
      threshold: highestReached,
      usagePercent: progress.usagePercent,
      spent: progress.spent,
      limit: budget.amount,
      severity: meta.severity,
      title: meta.title,
      message: meta.message,
    });
  }

  return alerts.sort((a, b) => b.usagePercent - a.usagePercent);
}

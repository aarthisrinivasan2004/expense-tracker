import {
  getExpenseCategoryMeta,
  normalizeExpenseCategory,
} from '@/constants/expenseCategories';
import { getIncomeCategoryMeta } from '@/constants/incomeCategories';
import { SpendlyColors } from '@/constants/spendlyTheme';
import {
  calculateBudgetProgress,
  calculateOverallBudgetSummary,
} from '@/services/budgetCalculationService';
import {
  AnalyticsDateRangePreset,
  AnalyticsSummary,
  BudgetComparisonSummary,
  CategoryExpenseSlice,
  ComparisonBucket,
  ComparisonGranularity,
  DateRangeBounds,
  FinancialReportData,
  IncomeAnalysisSummary,
  IncomeBreakdownItem,
  ReportPeriodType,
  SpendingTrendMetrics,
} from '@/types/analytics';
import { BudgetRecord } from '@/types/budget';
import { Transaction } from '@/types/transaction';

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

function endOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

function formatDateLabel(d: Date): string {
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function diffDaysInclusive(start: Date, end: Date): number {
  const s = startOfDay(start).getTime();
  const e = startOfDay(end).getTime();
  return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1);
}

export function resolveDateRange(
  preset: AnalyticsDateRangePreset,
  customStart?: string,
  customEnd?: string
): DateRangeBounds {
  const now = new Date();
  let start: Date;
  let end: Date = endOfDay(now);
  let label = '';

  if (preset === 'this_week') {
    const day = now.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    start = startOfDay(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday)
    );
    label = 'This Week';
  } else if (preset === 'this_month') {
    start = startOfDay(new Date(now.getFullYear(), now.getMonth(), 1));
    label = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  } else if (preset === 'last_month') {
    start = startOfDay(new Date(now.getFullYear(), now.getMonth() - 1, 1));
    end = endOfDay(new Date(now.getFullYear(), now.getMonth(), 0));
    label = start.toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });
  } else if (preset === 'last_3_months') {
    start = startOfDay(new Date(now.getFullYear(), now.getMonth() - 2, 1));
    label = 'Last 3 Months';
  } else if (preset === 'this_year') {
    start = startOfDay(new Date(now.getFullYear(), 0, 1));
    label = `${now.getFullYear()}`;
  } else {
    const parsedStart =
      customStart && /^\d{4}-\d{2}-\d{2}$/.test(customStart.trim())
        ? new Date(`${customStart.trim()}T00:00:00`)
        : new Date(now.getFullYear(), now.getMonth(), 1);
    const parsedEnd =
      customEnd && /^\d{4}-\d{2}-\d{2}$/.test(customEnd.trim())
        ? new Date(`${customEnd.trim()}T23:59:59`)
        : endOfDay(now);

    start = Number.isNaN(parsedStart.getTime())
      ? startOfDay(new Date(now.getFullYear(), now.getMonth(), 1))
      : startOfDay(parsedStart);
    end = Number.isNaN(parsedEnd.getTime())
      ? endOfDay(now)
      : endOfDay(parsedEnd);

    if (end < start) {
      end = endOfDay(start);
    }
    label = `${formatDateLabel(start)} – ${formatDateLabel(end)}`;
  }

  return {
    start,
    end,
    daysCount: diffDaysInclusive(start, end),
    label,
  };
}

export function filterTransactionsByRange(
  transactions: Transaction[],
  range: DateRangeBounds
): Transaction[] {
  return transactions.filter((txn) => {
    const d = new Date(txn.date);
    return d >= range.start && d <= range.end;
  });
}

export function calculateAnalyticsSummary(
  transactions: Transaction[],
  range: DateRangeBounds
): AnalyticsSummary {
  let totalIncome = 0;
  let totalExpenses = 0;
  const categoryTotals = new Map<string, number>();

  for (const txn of transactions) {
    if (!Number.isFinite(txn.amount) || txn.amount <= 0) continue;
    if (txn.type === 'income') {
      totalIncome += txn.amount;
    } else {
      totalExpenses += txn.amount;
      const cat = normalizeExpenseCategory(txn.category);
      categoryTotals.set(cat, (categoryTotals.get(cat) ?? 0) + txn.amount);
    }
  }

  const netSavings = totalIncome - totalExpenses;
  const savingsRate =
    totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;
  const averageDailySpending =
    range.daysCount > 0 ? Math.round(totalExpenses / range.daysCount) : 0;

  let highestSpendingCategory: string | null = null;
  let highestSpendingAmount = 0;
  categoryTotals.forEach((amount, cat) => {
    if (amount > highestSpendingAmount) {
      highestSpendingAmount = amount;
      highestSpendingCategory = cat;
    }
  });

  return {
    totalIncome,
    totalExpenses,
    netSavings,
    savingsRate,
    averageDailySpending,
    highestSpendingCategory,
    highestSpendingAmount,
    transactionCount: transactions.length,
  };
}

export function buildIncomeExpenseSeries(
  transactions: Transaction[],
  range: DateRangeBounds,
  granularity: ComparisonGranularity
): ComparisonBucket[] {
  const map = new Map<string, ComparisonBucket>();
  const orderedKeys: string[] = [];

  if (granularity === 'daily') {
    const days = Math.min(14, range.daysCount);
    const cursor = new Date(range.end);
    cursor.setDate(cursor.getDate() - (days - 1));

    for (let i = 0; i < days; i += 1) {
      const d = new Date(cursor);
      d.setDate(cursor.getDate() + i);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      orderedKeys.push(key);
      map.set(key, {
        key,
        label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        income: 0,
        expense: 0,
        net: 0,
      });
    }

    for (const txn of transactions) {
      const d = new Date(txn.date);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const bucket = map.get(key);
      if (bucket) {
        if (txn.type === 'income') bucket.income += txn.amount;
        else bucket.expense += txn.amount;
        bucket.net = bucket.income - bucket.expense;
      }
    }
  } else if (granularity === 'weekly') {
    const weekLabels = ['W1', 'W2', 'W3', 'W4'];
    weekLabels.forEach((lbl, idx) => {
      const key = `w_${idx}`;
      orderedKeys.push(key);
      map.set(key, { key, label: lbl, income: 0, expense: 0, net: 0 });
    });

    for (const txn of transactions) {
      const d = new Date(txn.date);
      const diffDays = Math.floor(
        (range.end.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays >= 0 && diffDays < 28) {
        const idx = Math.min(3, Math.max(0, 3 - Math.floor(diffDays / 7)));
        const bucket = map.get(`w_${idx}`)!;
        if (txn.type === 'income') bucket.income += txn.amount;
        else bucket.expense += txn.amount;
        bucket.net = bucket.income - bucket.expense;
      }
    }
  } else if (granularity === 'monthly') {
    const now = range.end;
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      orderedKeys.push(key);
      map.set(key, {
        key,
        label: d.toLocaleDateString('en-IN', { month: 'short' }),
        income: 0,
        expense: 0,
        net: 0,
      });
    }

    for (const txn of transactions) {
      const d = new Date(txn.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const bucket = map.get(key);
      if (bucket) {
        if (txn.type === 'income') bucket.income += txn.amount;
        else bucket.expense += txn.amount;
        bucket.net = bucket.income - bucket.expense;
      }
    }
  } else {
    // Yearly
    const currentYear = range.end.getFullYear();
    for (let y = currentYear - 2; y <= currentYear; y += 1) {
      const key = `${y}`;
      orderedKeys.push(key);
      map.set(key, { key, label: key, income: 0, expense: 0, net: 0 });
    }

    for (const txn of transactions) {
      const key = `${new Date(txn.date).getFullYear()}`;
      const bucket = map.get(key);
      if (bucket) {
        if (txn.type === 'income') bucket.income += txn.amount;
        else bucket.expense += txn.amount;
        bucket.net = bucket.income - bucket.expense;
      }
    }
  }

  return orderedKeys.map((k) => map.get(k)!);
}

export function buildExpenseCategoryAnalysis(
  transactions: Transaction[]
): CategoryExpenseSlice[] {
  const expenses = transactions.filter(
    (t) => t.type === 'expense' && Number.isFinite(t.amount) && t.amount > 0
  );
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
  const grouped = new Map<string, Transaction[]>();

  for (const txn of expenses) {
    const cat = normalizeExpenseCategory(txn.category);
    const list = grouped.get(cat) ?? [];
    list.push(txn);
    grouped.set(cat, list);
  }

  return Array.from(grouped.entries())
    .map(([category, list]) => {
      const amount = list.reduce((s, t) => s + t.amount, 0);
      const meta = getExpenseCategoryMeta(category);
      const percentage =
        totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0;

      return {
        category: meta.label,
        amount,
        percentage,
        count: list.length,
        color: meta.color,
        bg: meta.bg,
        transactions: list.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        ),
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

export function calculateSpendingTrends(
  allTransactions: Transaction[],
  range: DateRangeBounds
): SpendingTrendMetrics {
  const now = new Date();
  const weekRange = resolveDateRange('this_week');
  const monthRange = resolveDateRange('this_month');

  const weeklySpending = filterTransactionsByRange(allTransactions, weekRange)
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);

  const monthlySpending = filterTransactionsByRange(allTransactions, monthRange)
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);

  const currentExpenses = filterTransactionsByRange(
    allTransactions,
    range
  ).filter((t) => t.type === 'expense');

  const currentPeriodSpending = currentExpenses.reduce(
    (s, t) => s + t.amount,
    0
  );

  // Previous period of equal length right before range.start
  const prevEnd = new Date(range.start.getTime() - 1);
  const prevStart = startOfDay(
    new Date(prevEnd.getTime() - (range.daysCount - 1) * 24 * 60 * 60 * 1000)
  );
  const previousPeriodSpending = allTransactions
    .filter((t) => {
      if (t.type !== 'expense') return false;
      const d = new Date(t.date);
      return d >= prevStart && d <= prevEnd;
    })
    .reduce((s, t) => s + t.amount, 0);

  let periodChangePercent = 0;
  let trendDirection: 'up' | 'down' | 'flat' = 'flat';
  if (previousPeriodSpending > 0) {
    periodChangePercent = Math.round(
      ((currentPeriodSpending - previousPeriodSpending) /
        previousPeriodSpending) *
        100
    );
    trendDirection =
      periodChangePercent > 0 ? 'up' : periodChangePercent < 0 ? 'down' : 'flat';
  } else if (currentPeriodSpending > 0) {
    periodChangePercent = 100;
    trendDirection = 'up';
  }

  const dailyTotals = new Map<string, { label: string; amount: number }>();
  for (const txn of currentExpenses) {
    const d = new Date(txn.date);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const prev = dailyTotals.get(key) ?? {
      label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      amount: 0,
    };
    prev.amount += txn.amount;
    dailyTotals.set(key, prev);
  }

  let highestSpendingDay: { dateLabel: string; amount: number } | null = null;
  let lowestSpendingDay: { dateLabel: string; amount: number } | null = null;

  dailyTotals.forEach((entry) => {
    if (!highestSpendingDay || entry.amount > highestSpendingDay.amount) {
      highestSpendingDay = { dateLabel: entry.label, amount: entry.amount };
    }
    if (!lowestSpendingDay || entry.amount < lowestSpendingDay.amount) {
      lowestSpendingDay = { dateLabel: entry.label, amount: entry.amount };
    }
  });

  const averageDailySpending =
    range.daysCount > 0 ? Math.round(currentPeriodSpending / range.daysCount) : 0;

  // Keep reference to now so lint doesn't complain
  void now;

  return {
    weeklySpending,
    monthlySpending,
    previousPeriodSpending,
    currentPeriodSpending,
    periodChangePercent,
    trendDirection,
    averageDailySpending,
    highestSpendingDay,
    lowestSpendingDay,
  };
}

export function buildBudgetVsActualAnalysis(
  budgets: BudgetRecord[],
  transactions: Transaction[]
): BudgetComparisonSummary {
  const overall = calculateOverallBudgetSummary(budgets, transactions);
  const categoryBudgets = budgets
    .filter((b) => Boolean(b.categoryId))
    .map((b) => calculateBudgetProgress(b, transactions));

  const exceededCategories = categoryBudgets.filter((p) => p.isExceeded);

  return {
    overall,
    categoryBudgets,
    exceededCategories,
  };
}

const METHOD_COLORS: Record<string, string> = {
  'Bank Transfer': SpendlyColors.primary,
  UPI: SpendlyColors.income,
  Cash: SpendlyColors.secondary,
  'Credit Card': '#4E6AF3',
  'Debit Card': '#0D9488',
  Other: SpendlyColors.textSecondary,
};

export function buildIncomeAnalysis(
  allTransactions: Transaction[],
  rangeTransactions: Transaction[]
): IncomeAnalysisSummary {
  const incomes = rangeTransactions.filter(
    (t) => t.type === 'income' && Number.isFinite(t.amount) && t.amount > 0
  );
  const totalIncome = incomes.reduce((s, t) => s + t.amount, 0);

  const catMap = new Map<string, { amount: number; count: number }>();
  const pmMap = new Map<string, { amount: number; count: number }>();

  for (const txn of incomes) {
    const cPrev = catMap.get(txn.category) ?? { amount: 0, count: 0 };
    cPrev.amount += txn.amount;
    cPrev.count += 1;
    catMap.set(txn.category, cPrev);

    const pm = txn.paymentMethod ?? 'Bank Transfer';
    const pPrev = pmMap.get(pm) ?? { amount: 0, count: 0 };
    pPrev.amount += txn.amount;
    pPrev.count += 1;
    pmMap.set(pm, pPrev);
  }

  const byCategory: IncomeBreakdownItem[] = Array.from(catMap.entries())
    .map(([label, stats]) => ({
      label,
      amount: stats.amount,
      count: stats.count,
      percentage: totalIncome > 0 ? Math.round((stats.amount / totalIncome) * 100) : 0,
      color: getIncomeCategoryMeta(label).color,
    }))
    .sort((a, b) => b.amount - a.amount);

  const byPaymentMethod: IncomeBreakdownItem[] = Array.from(pmMap.entries())
    .map(([label, stats]) => ({
      label,
      amount: stats.amount,
      count: stats.count,
      percentage: totalIncome > 0 ? Math.round((stats.amount / totalIncome) * 100) : 0,
      color: METHOD_COLORS[label] ?? SpendlyColors.primary,
    }))
    .sort((a, b) => b.amount - a.amount);

  const now = new Date();
  const monthlyTrend: { label: string; amount: number }[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const mDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mAmount = allTransactions
      .filter((t) => {
        if (t.type !== 'income') return false;
        const d = new Date(t.date);
        return (
          d.getMonth() === mDate.getMonth() &&
          d.getFullYear() === mDate.getFullYear()
        );
      })
      .reduce((s, t) => s + t.amount, 0);

    monthlyTrend.push({
      label: mDate.toLocaleDateString('en-IN', { month: 'short' }),
      amount: mAmount,
    });
  }

  const nonZeroMonths = monthlyTrend.filter((m) => m.amount > 0);
  const averageMonthlyIncome =
    nonZeroMonths.length > 0
      ? Math.round(
          nonZeroMonths.reduce((s, m) => s + m.amount, 0) / nonZeroMonths.length
        )
      : 0;

  const highestSource =
    byCategory.length > 0
      ? { name: byCategory[0].label, amount: byCategory[0].amount }
      : null;

  return {
    totalIncome,
    byCategory,
    byPaymentMethod,
    monthlyTrend,
    highestSource,
    averageMonthlyIncome,
  };
}

export function generateFinancialReport(
  allTransactions: Transaction[],
  budgets: BudgetRecord[],
  periodType: ReportPeriodType,
  customStart?: string,
  customEnd?: string
): FinancialReportData {
  const now = new Date();
  let range: DateRangeBounds;
  let title = 'Financial Report';

  if (periodType === 'daily') {
    range = {
      start: startOfDay(now),
      end: endOfDay(now),
      daysCount: 1,
      label: formatDateLabel(now),
    };
    title = 'Daily Financial Report';
  } else if (periodType === 'weekly') {
    range = resolveDateRange('this_week');
    title = 'Weekly Financial Report';
  } else if (periodType === 'monthly') {
    range = resolveDateRange('this_month');
    title = 'Monthly Financial Report';
  } else if (periodType === 'yearly') {
    range = resolveDateRange('this_year');
    title = 'Yearly Financial Report';
  } else {
    range = resolveDateRange('custom', customStart, customEnd);
    title = 'Custom Financial Report';
  }

  const scopedTransactions = filterTransactionsByRange(allTransactions, range);
  const summary = calculateAnalyticsSummary(scopedTransactions, range);
  const expenseBreakdown = buildExpenseCategoryAnalysis(scopedTransactions);
  const incomeAnalysis = buildIncomeAnalysis(allTransactions, scopedTransactions);
  const budgetSummary = calculateOverallBudgetSummary(budgets, allTransactions);

  return {
    title,
    periodType,
    dateRangeLabel: range.label,
    generatedAt: new Date().toLocaleString('en-IN'),
    summary,
    expenseBreakdown,
    incomeBreakdown: incomeAnalysis.byCategory,
    budgetSummary,
    transactions: [...scopedTransactions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    ),
  };
}

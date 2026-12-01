import AsyncStorage from '@react-native-async-storage/async-storage';

import { normalizeExpenseCategory } from '@/constants/expenseCategories';
import {
  ChartBucket,
  ExpenseOverviewData,
  FinancialSummary,
  OverviewPeriod,
  Transaction,
  TransactionFilterState,
} from '@/types/transaction';

const STORAGE_KEY = 'spendly_transactions_v1';

function daysAgoIso(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
}

const INITIAL_MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 'txn_001',
    title: 'Monthly Salary',
    category: 'Salary',
    type: 'income',
    amount: 25000,
    date: daysAgoIso(1),
    note: 'Primary monthly salary credit',
    paymentMethod: 'Bank Transfer',
    createdAt: daysAgoIso(1),
  },
  {
    id: 'txn_002',
    title: 'Lunch & Groceries',
    category: 'Food',
    type: 'expense',
    amount: 850,
    date: daysAgoIso(0),
    note: 'Fresh produce and lunch',
    paymentMethod: 'UPI',
    createdAt: daysAgoIso(0),
  },
  {
    id: 'txn_003',
    title: 'Online Shopping',
    category: 'Shopping',
    type: 'expense',
    amount: 2500,
    date: daysAgoIso(2),
    note: 'Apparel & home essentials',
    paymentMethod: 'Credit Card',
    createdAt: daysAgoIso(2),
  },
  {
    id: 'txn_004',
    title: 'UI Design Freelance',
    category: 'Freelance',
    type: 'income',
    amount: 3500,
    date: daysAgoIso(3),
    note: 'Client milestone payment',
    paymentMethod: 'UPI',
    createdAt: daysAgoIso(3),
  },
  {
    id: 'txn_005',
    title: 'Metro & Cab Rides',
    category: 'Transport',
    type: 'expense',
    amount: 450,
    date: daysAgoIso(4),
    note: 'Weekly commute',
    paymentMethod: 'UPI',
    createdAt: daysAgoIso(4),
  },
  {
    id: 'txn_006',
    title: 'Electricity Bill',
    category: 'Electricity',
    type: 'expense',
    amount: 1200,
    date: daysAgoIso(6),
    note: 'Monthly power utility',
    paymentMethod: 'Bank Transfer',
    createdAt: daysAgoIso(6),
  },
];

async function readStoredTransactions(): Promise<Transaction[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(INITIAL_MOCK_TRANSACTIONS)
    );
    return [...INITIAL_MOCK_TRANSACTIONS];
  }
  try {
    const parsed = JSON.parse(raw) as Transaction[];
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [...INITIAL_MOCK_TRANSACTIONS];
  } catch {
    return [...INITIAL_MOCK_TRANSACTIONS];
  }
}

async function writeStoredTransactions(transactions: Transaction[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

let activeCurrencySymbol = '₹';
let activeNumberLocale = 'en-IN';

export function setActiveCurrencyDisplay(
  symbol: string,
  numberFormat: 'indian' | 'international'
): void {
  activeCurrencySymbol = symbol;
  activeNumberLocale = numberFormat === 'indian' ? 'en-IN' : 'en-US';
}

export function formatINR(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toLocaleString(activeNumberLocale);
  return amount < 0
    ? `-${activeCurrencySymbol}${formatted}`
    : `${activeCurrencySymbol}${formatted}`;
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) return 'Today';

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) return 'Yesterday';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function calculateFinancialSummary(
  transactions: Transaction[]
): FinancialSummary {
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const txn of transactions) {
    if (txn.type === 'income' && Number.isFinite(txn.amount) && txn.amount > 0) {
      totalIncome += txn.amount;
    } else if (txn.type === 'expense' && Number.isFinite(txn.amount) && txn.amount > 0) {
      totalExpenses += txn.amount;
    }
  }

  const availableBalance = totalIncome - totalExpenses;
  return {
    totalBalance: availableBalance,
    availableBalance,
    totalIncome,
    totalExpenses,
  };
}

export function getRecentTransactions(
  transactions: Transaction[],
  limit = 5
): Transaction[] {
  return [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
}

export function buildExpenseOverview(
  transactions: Transaction[],
  period: OverviewPeriod
): ExpenseOverviewData {
  const now = new Date();
  let buckets: ChartBucket[] = [];

  if (period === 'weekly') {
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const map = new Map<string, ChartBucket>();
    const orderedKeys: string[] = [];

    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      orderedKeys.push(key);
      map.set(key, { label: dayLabels[d.getDay()], income: 0, expense: 0 });
    }

    for (const txn of transactions) {
      const d = new Date(txn.date);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const bucket = map.get(key);
      if (bucket) {
        if (txn.type === 'income') bucket.income += txn.amount;
        else bucket.expense += txn.amount;
      }
    }

    buckets = orderedKeys.map((k) => map.get(k)!);
  } else if (period === 'monthly') {
    const weekBuckets: ChartBucket[] = [
      { label: 'W1', income: 0, expense: 0 },
      { label: 'W2', income: 0, expense: 0 },
      { label: 'W3', income: 0, expense: 0 },
      { label: 'W4', income: 0, expense: 0 },
    ];

    for (const txn of transactions) {
      const d = new Date(txn.date);
      const diffDays = Math.floor(
        (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays >= 0 && diffDays < 28) {
        const bucketIdx = Math.min(3, Math.max(0, 3 - Math.floor(diffDays / 7)));
        if (txn.type === 'income') weekBuckets[bucketIdx].income += txn.amount;
        else weekBuckets[bucketIdx].expense += txn.amount;
      }
    }
    buckets = weekBuckets;
  } else {
    const quarterBuckets: ChartBucket[] = [
      { label: 'Q1', income: 0, expense: 0 },
      { label: 'Q2', income: 0, expense: 0 },
      { label: 'Q3', income: 0, expense: 0 },
      { label: 'Q4', income: 0, expense: 0 },
    ];
    const currentYear = now.getFullYear();

    for (const txn of transactions) {
      const d = new Date(txn.date);
      if (d.getFullYear() === currentYear) {
        const qIdx = Math.floor(d.getMonth() / 3);
        if (txn.type === 'income') quarterBuckets[qIdx].income += txn.amount;
        else quarterBuckets[qIdx].expense += txn.amount;
      }
    }
    buckets = quarterBuckets;
  }

  const totalIncome = buckets.reduce((sum, b) => sum + b.income, 0);
  const totalExpense = buckets.reduce((sum, b) => sum + b.expense, 0);
  const savingsRatePercent =
    totalIncome > 0
      ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100)
      : 0;

  let trendDirection: 'up' | 'down' | 'neutral' = 'neutral';
  let trendLabel = 'No activity yet';

  if (totalIncome > 0 || totalExpense > 0) {
    if (savingsRatePercent >= 50) {
      trendDirection = 'up';
      trendLabel = `${savingsRatePercent}% saved`;
    } else if (savingsRatePercent > 0) {
      trendDirection = 'up';
      trendLabel = `${savingsRatePercent}% net positive`;
    } else {
      trendDirection = 'down';
      trendLabel = 'Expenses exceed income';
    }
  }

  return {
    period,
    buckets,
    totalIncome,
    totalExpense,
    savingsRatePercent,
    trendDirection,
    trendLabel,
  };
}

export function filterAndSortTransactions(
  transactions: Transaction[],
  filters: TransactionFilterState
): Transaction[] {
  const query = filters.searchQuery.trim().toLowerCase();
  const now = new Date();

  const filtered = transactions.filter((txn) => {
    if (filters.type !== 'all' && txn.type !== filters.type) {
      return false;
    }

    if (query) {
      const titleMatch = txn.title.toLowerCase().includes(query);
      const noteMatch = (txn.note ?? '').toLowerCase().includes(query);
      if (!titleMatch && !noteMatch) {
        return false;
      }
    }

    if (filters.category !== 'All') {
      const normalizedCategory =
        txn.type === 'expense'
          ? normalizeExpenseCategory(txn.category)
          : txn.category;
      if (normalizedCategory !== filters.category) {
        return false;
      }
    }

    if (filters.paymentMethod !== 'All') {
      const method = txn.paymentMethod ?? 'UPI';
      if (method !== filters.paymentMethod) {
        return false;
      }
    }

    const txnDate = new Date(txn.date);
    if (filters.dateFilter === 'today') {
      if (
        txnDate.getDate() !== now.getDate() ||
        txnDate.getMonth() !== now.getMonth() ||
        txnDate.getFullYear() !== now.getFullYear()
      ) {
        return false;
      }
    } else if (filters.dateFilter === 'this_week') {
      const diffDays =
        (now.getTime() - txnDate.getTime()) / (1000 * 60 * 60 * 24);
      if (diffDays < 0 || diffDays > 7) {
        return false;
      }
    } else if (filters.dateFilter === 'this_month') {
      if (
        txnDate.getMonth() !== now.getMonth() ||
        txnDate.getFullYear() !== now.getFullYear()
      ) {
        return false;
      }
    } else if (filters.dateFilter === 'this_year') {
      if (txnDate.getFullYear() !== now.getFullYear()) {
        return false;
      }
    } else if (filters.dateFilter === 'custom') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(filters.startDate.trim())) {
        const start = new Date(`${filters.startDate.trim()}T00:00:00`);
        if (txnDate < start) return false;
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(filters.endDate.trim())) {
        const end = new Date(`${filters.endDate.trim()}T23:59:59.999`);
        if (txnDate > end) return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'newest') {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
    if (filters.sortBy === 'oldest') {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    }
    if (filters.sortBy === 'highest') {
      return b.amount - a.amount;
    }
    return a.amount - b.amount;
  });
}

export const transactionService = {
  async getTransactions(): Promise<Transaction[]> {
    return readStoredTransactions();
  },

  async getTransactionById(id: string): Promise<Transaction | null> {
    const all = await readStoredTransactions();
    return all.find((t) => t.id === id) ?? null;
  },

  async addTransaction(
    input: Omit<Transaction, 'id' | 'createdAt'>
  ): Promise<Transaction> {
    const all = await readStoredTransactions();
    const now = new Date().toISOString();
    const created: Transaction = {
      ...input,
      id: `txn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
    };
    const next = [created, ...all];
    await writeStoredTransactions(next);
    return created;
  },

  async updateTransaction(
    id: string,
    updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>
  ): Promise<Transaction | null> {
    const all = await readStoredTransactions();
    const index = all.findIndex((t) => t.id === id);
    if (index === -1) return null;

    const updated: Transaction = {
      ...all[index],
      ...updates,
    };
    const next = [...all];
    next[index] = updated;
    await writeStoredTransactions(next);
    return updated;
  },

  async deleteTransaction(id: string): Promise<boolean> {
    const all = await readStoredTransactions();
    const next = all.filter((t) => t.id !== id);
    if (next.length === all.length) return false;
    await writeStoredTransactions(next);
    return true;
  },

  async replaceAllTransactions(transactions: Transaction[]): Promise<void> {
    await writeStoredTransactions(transactions);
  },

  async appendTransactions(newItems: Transaction[]): Promise<void> {
    const all = await readStoredTransactions();
    await writeStoredTransactions([...newItems, ...all]);
  },
};

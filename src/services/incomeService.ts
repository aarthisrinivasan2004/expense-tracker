import { transactionService } from '@/services/transactionService';
import { FormErrors } from '@/types/auth';
import {
  IncomeCategorySummary,
  IncomeDateFilter,
  IncomeFormValues,
  IncomePayload,
  IncomeRecord,
} from '@/types/income';
import { IncomeCategory, Transaction } from '@/types/transaction';

const VALID_INCOME_CATEGORIES: IncomeCategory[] = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Rental Income',
  'Other',
];

export function toIncomeRecord(txn: Transaction): IncomeRecord {
  const category: IncomeCategory = VALID_INCOME_CATEGORIES.includes(
    txn.category as IncomeCategory
  )
    ? (txn.category as IncomeCategory)
    : 'Other';

  return {
    id: txn.id,
    title: txn.title,
    amount: txn.amount,
    category,
    date: txn.date,
    paymentMethod: txn.paymentMethod ?? 'Bank Transfer',
    description: txn.note,
    createdAt: txn.createdAt ?? txn.date,
  };
}

export function extractIncomeRecords(transactions: Transaction[]): IncomeRecord[] {
  return transactions
    .filter((t) => t.type === 'income')
    .map(toIncomeRecord)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function calculateTotalIncome(incomes: IncomeRecord[]): number {
  return incomes.reduce((sum, item) => {
    if (!Number.isFinite(item.amount) || item.amount <= 0) return sum;
    return sum + item.amount;
  }, 0);
}

export function calculateMonthlyIncome(incomes: IncomeRecord[]): number {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  return incomes.reduce((sum, item) => {
    const d = new Date(item.date);
    if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
      return sum + item.amount;
    }
    return sum;
  }, 0);
}

export function getIncomeCategoryBreakdown(
  incomes: IncomeRecord[]
): IncomeCategorySummary[] {
  const total = calculateTotalIncome(incomes);
  const grouped = new Map<IncomeCategory, { total: number; count: number }>();

  for (const item of incomes) {
    const prev = grouped.get(item.category) ?? { total: 0, count: 0 };
    grouped.set(item.category, {
      total: prev.total + item.amount,
      count: prev.count + 1,
    });
  }

  return Array.from(grouped.entries())
    .map(([category, stats]) => ({
      category,
      total: stats.total,
      count: stats.count,
      percentage: total > 0 ? Math.round((stats.total / total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

export function filterIncomes(
  incomes: IncomeRecord[],
  filters: {
    searchQuery: string;
    category: IncomeCategory | 'All';
    dateFilter: IncomeDateFilter;
  }
): IncomeRecord[] {
  const query = filters.searchQuery.trim().toLowerCase();
  const now = new Date();

  return incomes.filter((item) => {
    if (query && !item.title.toLowerCase().includes(query)) {
      return false;
    }
    if (filters.category !== 'All' && item.category !== filters.category) {
      return false;
    }

    const itemDate = new Date(item.date);
    if (filters.dateFilter === 'this_month') {
      if (
        itemDate.getMonth() !== now.getMonth() ||
        itemDate.getFullYear() !== now.getFullYear()
      ) {
        return false;
      }
    } else if (filters.dateFilter === 'last_30_days') {
      const diffMs = now.getTime() - itemDate.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      if (diffDays < 0 || diffDays > 30) {
        return false;
      }
    } else if (filters.dateFilter === 'this_year') {
      if (itemDate.getFullYear() !== now.getFullYear()) {
        return false;
      }
    }

    return true;
  });
}

export type IncomeFormField = 'title' | 'amount' | 'date';

export function validateIncomeForm(
  values: IncomeFormValues
): FormErrors<IncomeFormField> {
  const errors: FormErrors<IncomeFormField> = {};

  if (!values.title.trim()) {
    errors.title = 'Income title is required.';
  } else if (values.title.trim().length < 2) {
    errors.title = 'Income title must be at least 2 characters.';
  }

  const parsedAmount = Number(values.amount.replace(/,/g, '').trim());
  if (!values.amount.trim()) {
    errors.amount = 'Amount is required.';
  } else if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Amount must be greater than zero.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date.trim())) {
    errors.date = 'Use YYYY-MM-DD format (e.g. 2026-12-01).';
  } else {
    const parsedDate = new Date(`${values.date.trim()}T12:00:00`);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.date = 'Please enter a valid calendar date.';
    }
  }

  return errors;
}

export const incomeService = {
  async getIncomes(): Promise<IncomeRecord[]> {
    const all = await transactionService.getTransactions();
    return extractIncomeRecords(all);
  },

  async getIncomeById(id: string): Promise<IncomeRecord | null> {
    const txn = await transactionService.getTransactionById(id);
    if (!txn || txn.type !== 'income') return null;
    return toIncomeRecord(txn);
  },

  async addIncome(payload: IncomePayload): Promise<IncomeRecord> {
    const created = await transactionService.addTransaction({
      title: payload.title.trim(),
      amount: payload.amount,
      category: payload.category,
      type: 'income',
      date: payload.date,
      paymentMethod: payload.paymentMethod,
      note: payload.description?.trim() || undefined,
    });
    return toIncomeRecord(created);
  },

  async updateIncome(
    id: string,
    payload: IncomePayload
  ): Promise<IncomeRecord | null> {
    const updated = await transactionService.updateTransaction(id, {
      title: payload.title.trim(),
      amount: payload.amount,
      category: payload.category,
      type: 'income',
      date: payload.date,
      paymentMethod: payload.paymentMethod,
      note: payload.description?.trim() || undefined,
    });
    return updated ? toIncomeRecord(updated) : null;
  },

  async deleteIncome(id: string): Promise<boolean> {
    return transactionService.deleteTransaction(id);
  },
};

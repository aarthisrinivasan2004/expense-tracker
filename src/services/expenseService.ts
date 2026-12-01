import { normalizeExpenseCategory } from '@/constants/expenseCategories';
import { transactionService } from '@/services/transactionService';
import { FormErrors } from '@/types/auth';
import {
  ExpenseCategorySummary,
  ExpenseDateFilter,
  ExpenseFormValues,
  ExpensePayload,
  ExpenseRecord,
} from '@/types/expense';
import { ExpenseCategory, PaymentMethod, Transaction } from '@/types/transaction';

export function toExpenseRecord(txn: Transaction): ExpenseRecord {
  return {
    id: txn.id,
    title: txn.title,
    amount: txn.amount,
    category: normalizeExpenseCategory(txn.category),
    date: txn.date,
    paymentMethod: txn.paymentMethod ?? 'UPI',
    description: txn.note,
    createdAt: txn.createdAt ?? txn.date,
  };
}

export function extractExpenseRecords(
  transactions: Transaction[]
): ExpenseRecord[] {
  return transactions
    .filter((t) => t.type === 'expense')
    .map(toExpenseRecord)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function calculateTotalExpenses(expenses: ExpenseRecord[]): number {
  return expenses.reduce((sum, item) => {
    if (!Number.isFinite(item.amount) || item.amount <= 0) return sum;
    return sum + item.amount;
  }, 0);
}

export function calculateMonthlyExpenses(expenses: ExpenseRecord[]): number {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  return expenses.reduce((sum, item) => {
    const d = new Date(item.date);
    if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
      return sum + item.amount;
    }
    return sum;
  }, 0);
}

export function getExpenseCategoryBreakdown(
  expenses: ExpenseRecord[]
): ExpenseCategorySummary[] {
  const total = calculateTotalExpenses(expenses);
  const grouped = new Map<ExpenseCategory, { total: number; count: number }>();

  for (const item of expenses) {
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

export function filterExpenses(
  expenses: ExpenseRecord[],
  filters: {
    searchQuery: string;
    category: ExpenseCategory | 'All';
    dateFilter: ExpenseDateFilter;
    paymentMethod: PaymentMethod | 'All';
  }
): ExpenseRecord[] {
  const query = filters.searchQuery.trim().toLowerCase();
  const now = new Date();

  return expenses.filter((item) => {
    if (query && !item.title.toLowerCase().includes(query)) {
      return false;
    }
    if (filters.category !== 'All' && item.category !== filters.category) {
      return false;
    }
    if (
      filters.paymentMethod !== 'All' &&
      item.paymentMethod !== filters.paymentMethod
    ) {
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

export type ExpenseFormField = 'title' | 'amount' | 'date';

export function validateExpenseForm(
  values: ExpenseFormValues
): FormErrors<ExpenseFormField> {
  const errors: FormErrors<ExpenseFormField> = {};

  if (!values.title.trim()) {
    errors.title = 'Expense title is required.';
  } else if (values.title.trim().length < 2) {
    errors.title = 'Expense title must be at least 2 characters.';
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

export const expenseService = {
  async getExpenses(): Promise<ExpenseRecord[]> {
    const all = await transactionService.getTransactions();
    return extractExpenseRecords(all);
  },

  async getExpenseById(id: string): Promise<ExpenseRecord | null> {
    const txn = await transactionService.getTransactionById(id);
    if (!txn || txn.type !== 'expense') return null;
    return toExpenseRecord(txn);
  },

  async addExpense(payload: ExpensePayload): Promise<ExpenseRecord> {
    const created = await transactionService.addTransaction({
      title: payload.title.trim(),
      amount: payload.amount,
      category: payload.category,
      type: 'expense',
      date: payload.date,
      paymentMethod: payload.paymentMethod,
      note: payload.description?.trim() || undefined,
    });
    return toExpenseRecord(created);
  },

  async updateExpense(
    id: string,
    payload: ExpensePayload
  ): Promise<ExpenseRecord | null> {
    const updated = await transactionService.updateTransaction(id, {
      title: payload.title.trim(),
      amount: payload.amount,
      category: payload.category,
      type: 'expense',
      date: payload.date,
      paymentMethod: payload.paymentMethod,
      note: payload.description?.trim() || undefined,
    });
    return updated ? toExpenseRecord(updated) : null;
  },

  async deleteExpense(id: string): Promise<boolean> {
    return transactionService.deleteTransaction(id);
  },
};

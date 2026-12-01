import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { extractExpenseRecords, expenseService } from '@/services/expenseService';
import { extractIncomeRecords, incomeService } from '@/services/incomeService';
import { transactionService } from '@/services/transactionService';
import { ExpensePayload, ExpenseRecord } from '@/types/expense';
import { IncomePayload, IncomeRecord } from '@/types/income';
import { Transaction } from '@/types/transaction';

export type TransactionEventAction = 'added' | 'edited' | 'deleted';
export type TransactionEventListener = (
  action: TransactionEventAction,
  transaction: Transaction
) => void;

let activeTransactionListener: TransactionEventListener | null = null;

export function setTransactionEventListener(
  listener: TransactionEventListener | null
): void {
  activeTransactionListener = listener;
}

interface TransactionContextValue {
  transactions: Transaction[];
  incomes: IncomeRecord[];
  expenses: ExpenseRecord[];
  isLoading: boolean;
  refreshTransactions: () => Promise<void>;
  addIncome: (payload: IncomePayload) => Promise<IncomeRecord>;
  updateIncome: (id: string, payload: IncomePayload) => Promise<IncomeRecord | null>;
  deleteIncome: (id: string) => Promise<boolean>;
  getIncomeById: (id: string) => IncomeRecord | undefined;
  addExpense: (payload: ExpensePayload) => Promise<ExpenseRecord>;
  updateExpense: (id: string, payload: ExpensePayload) => Promise<ExpenseRecord | null>;
  deleteExpense: (id: string) => Promise<boolean>;
  getExpenseById: (id: string) => ExpenseRecord | undefined;
  getTransactionById: (id: string) => Transaction | undefined;
  deleteTransaction: (id: string) => Promise<boolean>;
  replaceAllTransactions: (items: Transaction[]) => Promise<void>;
  importTransactions: (items: Transaction[]) => Promise<void>;
}

const TransactionContext = createContext<TransactionContextValue | undefined>(
  undefined
);

export function TransactionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshTransactions = useCallback(async () => {
    const data = await transactionService.getTransactions();
    setTransactions(data);
  }, []);

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      try {
        const data = await transactionService.getTransactions();
        if (mounted) setTransactions(data);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const addIncome = useCallback(
    async (payload: IncomePayload) => {
      const created = await incomeService.addIncome(payload);
      await refreshTransactions();
      activeTransactionListener?.('added', {
        id: created.id,
        title: created.title,
        category: created.category,
        type: 'income',
        amount: created.amount,
        date: created.date,
        paymentMethod: created.paymentMethod,
        note: created.description,
        createdAt: created.createdAt,
      });
      return created;
    },
    [refreshTransactions]
  );

  const updateIncome = useCallback(
    async (id: string, payload: IncomePayload) => {
      const updated = await incomeService.updateIncome(id, payload);
      await refreshTransactions();
      if (updated) {
        activeTransactionListener?.('edited', {
          id: updated.id,
          title: updated.title,
          category: updated.category,
          type: 'income',
          amount: updated.amount,
          date: updated.date,
          paymentMethod: updated.paymentMethod,
          note: updated.description,
          createdAt: updated.createdAt,
        });
      }
      return updated;
    },
    [refreshTransactions]
  );

  const deleteIncome = useCallback(
    async (id: string) => {
      const existing = transactions.find((t) => t.id === id);
      const deleted = await incomeService.deleteIncome(id);
      if (deleted) {
        await refreshTransactions();
        if (existing) activeTransactionListener?.('deleted', existing);
      }
      return deleted;
    },
    [refreshTransactions, transactions]
  );

  const addExpense = useCallback(
    async (payload: ExpensePayload) => {
      const created = await expenseService.addExpense(payload);
      await refreshTransactions();
      activeTransactionListener?.('added', {
        id: created.id,
        title: created.title,
        category: created.category,
        type: 'expense',
        amount: created.amount,
        date: created.date,
        paymentMethod: created.paymentMethod,
        note: created.description,
        createdAt: created.createdAt,
      });
      return created;
    },
    [refreshTransactions]
  );

  const updateExpense = useCallback(
    async (id: string, payload: ExpensePayload) => {
      const updated = await expenseService.updateExpense(id, payload);
      await refreshTransactions();
      if (updated) {
        activeTransactionListener?.('edited', {
          id: updated.id,
          title: updated.title,
          category: updated.category,
          type: 'expense',
          amount: updated.amount,
          date: updated.date,
          paymentMethod: updated.paymentMethod,
          note: updated.description,
          createdAt: updated.createdAt,
        });
      }
      return updated;
    },
    [refreshTransactions]
  );

  const deleteExpense = useCallback(
    async (id: string) => {
      const existing = transactions.find((t) => t.id === id);
      const deleted = await expenseService.deleteExpense(id);
      if (deleted) {
        await refreshTransactions();
        if (existing) activeTransactionListener?.('deleted', existing);
      }
      return deleted;
    },
    [refreshTransactions, transactions]
  );

  const incomes = useMemo(
    () => extractIncomeRecords(transactions),
    [transactions]
  );

  const expenses = useMemo(
    () => extractExpenseRecords(transactions),
    [transactions]
  );

  const getIncomeById = useCallback(
    (id: string) => incomes.find((item) => item.id === id),
    [incomes]
  );

  const getExpenseById = useCallback(
    (id: string) => expenses.find((item) => item.id === id),
    [expenses]
  );

  const getTransactionById = useCallback(
    (id: string) => transactions.find((item) => item.id === id),
    [transactions]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      const existing = transactions.find((t) => t.id === id);
      const deleted = await transactionService.deleteTransaction(id);
      if (deleted) {
        await refreshTransactions();
        if (existing) activeTransactionListener?.('deleted', existing);
      }
      return deleted;
    },
    [refreshTransactions, transactions]
  );

  const replaceAllTransactions = useCallback(
    async (items: Transaction[]) => {
      await transactionService.replaceAllTransactions(items);
      await refreshTransactions();
    },
    [refreshTransactions]
  );

  const importTransactions = useCallback(
    async (items: Transaction[]) => {
      await transactionService.appendTransactions(items);
      await refreshTransactions();
    },
    [refreshTransactions]
  );

  const value = useMemo<TransactionContextValue>(
    () => ({
      transactions,
      incomes,
      expenses,
      isLoading,
      refreshTransactions,
      addIncome,
      updateIncome,
      deleteIncome,
      getIncomeById,
      addExpense,
      updateExpense,
      deleteExpense,
      getExpenseById,
      getTransactionById,
      deleteTransaction,
      replaceAllTransactions,
      importTransactions,
    }),
    [
      transactions,
      incomes,
      expenses,
      isLoading,
      refreshTransactions,
      addIncome,
      updateIncome,
      deleteIncome,
      getIncomeById,
      addExpense,
      updateExpense,
      deleteExpense,
      getExpenseById,
      getTransactionById,
      deleteTransaction,
      replaceAllTransactions,
      importTransactions,
    ]
  );

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions(): TransactionContextValue {
  const ctx = useContext(TransactionContext);
  if (!ctx) {
    throw new Error('useTransactions must be used within a TransactionProvider');
  }
  return ctx;
}

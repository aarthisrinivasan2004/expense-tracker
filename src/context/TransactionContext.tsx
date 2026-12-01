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
      return created;
    },
    [refreshTransactions]
  );

  const updateIncome = useCallback(
    async (id: string, payload: IncomePayload) => {
      const updated = await incomeService.updateIncome(id, payload);
      await refreshTransactions();
      return updated;
    },
    [refreshTransactions]
  );

  const deleteIncome = useCallback(
    async (id: string) => {
      const deleted = await incomeService.deleteIncome(id);
      if (deleted) {
        await refreshTransactions();
      }
      return deleted;
    },
    [refreshTransactions]
  );

  const addExpense = useCallback(
    async (payload: ExpensePayload) => {
      const created = await expenseService.addExpense(payload);
      await refreshTransactions();
      return created;
    },
    [refreshTransactions]
  );

  const updateExpense = useCallback(
    async (id: string, payload: ExpensePayload) => {
      const updated = await expenseService.updateExpense(id, payload);
      await refreshTransactions();
      return updated;
    },
    [refreshTransactions]
  );

  const deleteExpense = useCallback(
    async (id: string) => {
      const deleted = await expenseService.deleteExpense(id);
      if (deleted) {
        await refreshTransactions();
      }
      return deleted;
    },
    [refreshTransactions]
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
      const deleted = await transactionService.deleteTransaction(id);
      if (deleted) {
        await refreshTransactions();
      }
      return deleted;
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

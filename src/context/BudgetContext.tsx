import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useTransactions } from '@/context/TransactionContext';
import {
  buildCategoryBudgetViews,
  calculateBudgetProgress,
  calculateOverallBudgetSummary,
  evaluateBudgetAlerts,
} from '@/services/budgetCalculationService';
import { budgetService } from '@/services/budgetService';
import {
  BudgetAlertItem,
  BudgetPayload,
  BudgetProgress,
  BudgetRecord,
  CategoryBudgetView,
  OverallBudgetSummary,
} from '@/types/budget';

interface BudgetContextValue {
  budgets: BudgetRecord[];
  budgetProgresses: BudgetProgress[];
  overallSummary: OverallBudgetSummary;
  categoryViews: CategoryBudgetView[];
  alerts: BudgetAlertItem[];
  isLoading: boolean;
  refreshBudgets: () => Promise<void>;
  addBudget: (payload: BudgetPayload) => Promise<BudgetRecord>;
  updateBudget: (
    id: string,
    payload: Partial<BudgetPayload>
  ) => Promise<BudgetRecord | null>;
  deleteBudget: (id: string) => Promise<boolean>;
  replaceAllBudgets: (items: BudgetRecord[]) => Promise<void>;
  getBudgetProgressById: (id: string) => BudgetProgress | undefined;
}

const BudgetContext = createContext<BudgetContextValue | undefined>(undefined);

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const { transactions } = useTransactions();
  const [budgets, setBudgets] = useState<BudgetRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshBudgets = useCallback(async () => {
    const data = await budgetService.getBudgets();
    setBudgets(data);
  }, []);

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      try {
        const data = await budgetService.getBudgets();
        if (mounted) setBudgets(data);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const addBudget = useCallback(
    async (payload: BudgetPayload) => {
      const created = await budgetService.addBudget(payload);
      await refreshBudgets();
      return created;
    },
    [refreshBudgets]
  );

  const updateBudget = useCallback(
    async (id: string, payload: Partial<BudgetPayload>) => {
      const updated = await budgetService.updateBudget(id, payload);
      await refreshBudgets();
      return updated;
    },
    [refreshBudgets]
  );

  const deleteBudget = useCallback(
    async (id: string) => {
      const deleted = await budgetService.deleteBudget(id);
      if (deleted) {
        await refreshBudgets();
      }
      return deleted;
    },
    [refreshBudgets]
  );

  const replaceAllBudgets = useCallback(
    async (items: BudgetRecord[]) => {
      await budgetService.replaceAllBudgets(items);
      await refreshBudgets();
    },
    [refreshBudgets]
  );

  const budgetProgresses = useMemo(
    () => budgets.map((b) => calculateBudgetProgress(b, transactions)),
    [budgets, transactions]
  );

  const overallSummary = useMemo(
    () => calculateOverallBudgetSummary(budgets, transactions),
    [budgets, transactions]
  );

  const categoryViews = useMemo(
    () => buildCategoryBudgetViews(budgets, transactions),
    [budgets, transactions]
  );

  const alerts = useMemo(
    () => evaluateBudgetAlerts(budgets, transactions),
    [budgets, transactions]
  );

  const getBudgetProgressById = useCallback(
    (id: string) => budgetProgresses.find((p) => p.budget.id === id),
    [budgetProgresses]
  );

  const value = useMemo<BudgetContextValue>(
    () => ({
      budgets,
      budgetProgresses,
      overallSummary,
      categoryViews,
      alerts,
      isLoading,
      refreshBudgets,
      addBudget,
      updateBudget,
      deleteBudget,
      replaceAllBudgets,
      getBudgetProgressById,
    }),
    [
      budgets,
      budgetProgresses,
      overallSummary,
      categoryViews,
      alerts,
      isLoading,
      refreshBudgets,
      addBudget,
      updateBudget,
      deleteBudget,
      replaceAllBudgets,
      getBudgetProgressById,
    ]
  );

  return (
    <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>
  );
}

export function useBudgets(): BudgetContextValue {
  const ctx = useContext(BudgetContext);
  if (!ctx) {
    throw new Error('useBudgets must be used within a BudgetProvider');
  }
  return ctx;
}

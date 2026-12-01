import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_ALERT_THRESHOLDS } from '@/constants/budgetCategories';
import { FormErrors } from '@/types/auth';
import {
  BudgetFormValues,
  BudgetPayload,
  BudgetPeriodType,
  BudgetRecord,
} from '@/types/budget';

const STORAGE_KEY = 'spendly_budgets_v1';

export function getPeriodBounds(type: BudgetPeriodType): {
  startDate: string;
  endDate: string;
} {
  const now = new Date();
  if (type === 'weekly') {
    const day = now.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + diffToMonday
    );
    const end = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + 6
    );
    return {
      startDate: formatYMD(start),
      endDate: formatYMD(end),
    };
  }

  // Default: monthly
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    startDate: formatYMD(start),
    endDate: formatYMD(end),
  };
}

export function formatYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildInitialMockBudgets(): BudgetRecord[] {
  const bounds = getPeriodBounds('monthly');
  const startIso = new Date(`${bounds.startDate}T00:00:00`).toISOString();
  const endIso = new Date(`${bounds.endDate}T23:59:59`).toISOString();
  const nowIso = new Date().toISOString();

  return [
    {
      id: 'bdg_001',
      name: 'Monthly Overall Budget',
      amount: 15000,
      type: 'monthly',
      categoryId: undefined,
      startDate: startIso,
      endDate: endIso,
      alertThresholds: [...DEFAULT_ALERT_THRESHOLDS],
      triggeredThresholds: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'bdg_002',
      name: 'Food & Dining Limit',
      amount: 4000,
      type: 'monthly',
      categoryId: 'Food & Dining',
      startDate: startIso,
      endDate: endIso,
      alertThresholds: [...DEFAULT_ALERT_THRESHOLDS],
      triggeredThresholds: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'bdg_003',
      name: 'Shopping Budget',
      amount: 3000,
      type: 'monthly',
      categoryId: 'Shopping',
      startDate: startIso,
      endDate: endIso,
      alertThresholds: [...DEFAULT_ALERT_THRESHOLDS],
      triggeredThresholds: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}

async function readStoredBudgets(): Promise<BudgetRecord[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = buildInitialMockBudgets();
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    const parsed = JSON.parse(raw) as BudgetRecord[];
    return Array.isArray(parsed) ? parsed : buildInitialMockBudgets();
  } catch {
    return buildInitialMockBudgets();
  }
}

async function writeStoredBudgets(budgets: BudgetRecord[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(budgets));
}

export type BudgetFormField = 'name' | 'amount' | 'startDate' | 'endDate';

export function validateBudgetForm(
  values: BudgetFormValues
): FormErrors<BudgetFormField> {
  const errors: FormErrors<BudgetFormField> = {};

  if (!values.name.trim()) {
    errors.name = 'Budget name is required.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Budget name must be at least 2 characters.';
  }

  const parsedAmount = Number(values.amount.replace(/,/g, '').trim());
  if (!values.amount.trim()) {
    errors.amount = 'Budget amount is required.';
  } else if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Budget amount must be greater than zero.';
  }

  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const validStart = datePattern.test(values.startDate.trim());
  const validEnd = datePattern.test(values.endDate.trim());

  if (!validStart) {
    errors.startDate = 'Use YYYY-MM-DD format.';
  }
  if (!validEnd) {
    errors.endDate = 'Use YYYY-MM-DD format.';
  }

  if (validStart && validEnd) {
    const s = new Date(`${values.startDate.trim()}T00:00:00`);
    const e = new Date(`${values.endDate.trim()}T23:59:59`);
    if (Number.isNaN(s.getTime())) {
      errors.startDate = 'Enter a valid start date.';
    }
    if (Number.isNaN(e.getTime())) {
      errors.endDate = 'Enter a valid end date.';
    }
    if (!Number.isNaN(s.getTime()) && !Number.isNaN(e.getTime()) && e < s) {
      errors.endDate = 'End date must be on or after start date.';
    }
  }

  return errors;
}

export const budgetService = {
  async getBudgets(): Promise<BudgetRecord[]> {
    return readStoredBudgets();
  },

  async getBudgetById(id: string): Promise<BudgetRecord | null> {
    const all = await readStoredBudgets();
    return all.find((b) => b.id === id) ?? null;
  },

  async addBudget(payload: BudgetPayload): Promise<BudgetRecord> {
    const all = await readStoredBudgets();
    const now = new Date().toISOString();
    const created: BudgetRecord = {
      ...payload,
      id: `bdg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      triggeredThresholds: [],
      createdAt: now,
      updatedAt: now,
    };
    const next = [created, ...all];
    await writeStoredBudgets(next);
    return created;
  },

  async updateBudget(
    id: string,
    payload: Partial<BudgetPayload>
  ): Promise<BudgetRecord | null> {
    const all = await readStoredBudgets();
    const idx = all.findIndex((b) => b.id === id);
    if (idx === -1) return null;

    const updated: BudgetRecord = {
      ...all[idx],
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    const next = [...all];
    next[idx] = updated;
    await writeStoredBudgets(next);
    return updated;
  },

  async deleteBudget(id: string): Promise<boolean> {
    const all = await readStoredBudgets();
    const next = all.filter((b) => b.id !== id);
    if (next.length === all.length) return false;
    await writeStoredBudgets(next);
    return true;
  },

  async replaceAllBudgets(budgets: BudgetRecord[]): Promise<void> {
    await writeStoredBudgets(budgets);
  },
};

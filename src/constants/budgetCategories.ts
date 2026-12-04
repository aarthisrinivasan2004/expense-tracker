import { Ionicons } from '@expo/vector-icons';

import {
  EXPENSE_CATEGORIES,
  getExpenseCategoryMeta,
  normalizeExpenseCategory,
} from '@/constants/expenseCategories';
import { SpendlyColors } from '@/constants/spendlyTheme';
import { BudgetAlertSeverity } from '@/types/budget';

export {
  EXPENSE_CATEGORIES as BUDGET_CATEGORIES,
  getExpenseCategoryMeta as getBudgetCategoryMeta,
  normalizeExpenseCategory,
};

export const DEFAULT_ALERT_THRESHOLDS: number[] = [50, 75, 90, 100];

export const AVAILABLE_ALERT_THRESHOLDS: {
  value: number;
  label: string;
  description: string;
  severity: BudgetAlertSeverity;
}[] = [
  {
    value: 50,
    label: '50% Used',
    description: 'Informational halfway check-in',
    severity: 'info',
  },
  {
    value: 75,
    label: '75% Used',
    description: 'Approaching budget limit',
    severity: 'warning',
  },
  {
    value: 90,
    label: '90% Used',
    description: 'Budget nearly exhausted',
    severity: 'critical',
  },
  {
    value: 100,
    label: '100% Used',
    description: 'Budget limit reached / exceeded',
    severity: 'reached',
  },
];

export const ALERT_SEVERITY_STYLES: Record<
  BudgetAlertSeverity,
  { color: string; bg: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  info: {
    color: SpendlyColors.primary,
    bg: SpendlyColors.primarySoft,
    icon: 'information-circle-outline',
  },
  warning: {
    color: '#D97706',
    bg: '#FEF3C7',
    icon: 'warning-outline',
  },
  critical: {
    color: SpendlyColors.secondary,
    bg: SpendlyColors.secondarySoft,
    icon: 'flame-outline',
  },
  reached: {
    color: SpendlyColors.error,
    bg: SpendlyColors.errorSoft,
    icon: 'alert-circle-outline',
  },
  exceeded: {
    color: SpendlyColors.error,
    bg: SpendlyColors.errorSoft,
    icon: 'close-circle-outline',
  },
};

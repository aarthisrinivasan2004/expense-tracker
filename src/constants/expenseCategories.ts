import { Ionicons } from '@expo/vector-icons';

import { SpendlyColors } from '@/constants/spendlyTheme';
import { ExpenseCategory, PaymentMethod } from '@/types/transaction';

export interface ExpenseCategoryMeta {
  value: ExpenseCategory;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
}

export const EXPENSE_CATEGORIES: ExpenseCategoryMeta[] = [
  {
    value: 'Food & Dining',
    label: 'Food & Dining',
    icon: 'restaurant-outline',
    color: SpendlyColors.secondary,
    bg: SpendlyColors.secondarySoft,
  },
  {
    value: 'Shopping',
    label: 'Shopping',
    icon: 'bag-handle-outline',
    color: SpendlyColors.primary,
    bg: SpendlyColors.primarySoft,
  },
  {
    value: 'Transportation',
    label: 'Transportation',
    icon: 'car-outline',
    color: '#4E6AF3',
    bg: '#EDF0FF',
  },
  {
    value: 'Entertainment',
    label: 'Entertainment',
    icon: 'film-outline',
    color: '#9333EA',
    bg: '#F3E8FF',
  },
  {
    value: 'Healthcare',
    label: 'Healthcare',
    icon: 'medkit-outline',
    color: '#E5484D',
    bg: '#FFECEC',
  },
  {
    value: 'Education',
    label: 'Education',
    icon: 'school-outline',
    color: '#0284C7',
    bg: '#E0F2FE',
  },
  {
    value: 'Bills & Utilities',
    label: 'Bills & Utilities',
    icon: 'flash-outline',
    color: '#D97706',
    bg: '#FEF3C7',
  },
  {
    value: 'Travel',
    label: 'Travel',
    icon: 'airplane-outline',
    color: '#0D9488',
    bg: '#E6FFFA',
  },
  {
    value: 'Groceries',
    label: 'Groceries',
    icon: 'cart-outline',
    color: SpendlyColors.income,
    bg: SpendlyColors.incomeSoft,
  },
  {
    value: 'Other',
    label: 'Other',
    icon: 'receipt-outline',
    color: SpendlyColors.textSecondary,
    bg: SpendlyColors.background,
  },
];

const LEGACY_CATEGORY_MAP: Record<string, ExpenseCategory> = {
  Food: 'Food & Dining',
  Transport: 'Transportation',
  Electricity: 'Bills & Utilities',
};

export function normalizeExpenseCategory(category: string): ExpenseCategory {
  if (LEGACY_CATEGORY_MAP[category]) {
    return LEGACY_CATEGORY_MAP[category];
  }
  const match = EXPENSE_CATEGORIES.find((c) => c.value === category);
  return match ? match.value : 'Other';
}

export function getExpenseCategoryMeta(category: string): ExpenseCategoryMeta {
  const normalized = normalizeExpenseCategory(category);
  return (
    EXPENSE_CATEGORIES.find((item) => item.value === normalized) ??
    EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
  );
}

export const EXPENSE_PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: 'UPI', label: 'UPI', icon: 'phone-portrait-outline' },
  { value: 'Cash', label: 'Cash', icon: 'cash-outline' },
  { value: 'Debit Card', label: 'Debit Card', icon: 'card-outline' },
  { value: 'Credit Card', label: 'Credit Card', icon: 'card-outline' },
  { value: 'Bank Transfer', label: 'Bank Transfer', icon: 'business-outline' },
  { value: 'Other', label: 'Other', icon: 'ellipsis-horizontal-circle-outline' },
];

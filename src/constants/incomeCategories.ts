import { Ionicons } from '@expo/vector-icons';

import { SpendlyColors } from '@/constants/spendlyTheme';
import { IncomeCategory, PaymentMethod } from '@/types/transaction';

export interface IncomeCategoryMeta {
  value: IncomeCategory;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
}

export const INCOME_CATEGORIES: IncomeCategoryMeta[] = [
  {
    value: 'Salary',
    label: 'Salary',
    icon: 'briefcase-outline',
    color: SpendlyColors.income,
    bg: SpendlyColors.incomeSoft,
  },
  {
    value: 'Freelance',
    label: 'Freelance',
    icon: 'laptop-outline',
    color: SpendlyColors.primary,
    bg: SpendlyColors.primarySoft,
  },
  {
    value: 'Business',
    label: 'Business',
    icon: 'storefront-outline',
    color: '#4E6AF3',
    bg: '#EDF0FF',
  },
  {
    value: 'Investment',
    label: 'Investment',
    icon: 'trending-up-outline',
    color: '#0D9488',
    bg: '#E6FFFA',
  },
  {
    value: 'Rental Income',
    label: 'Rental Income',
    icon: 'home-outline',
    color: SpendlyColors.secondary,
    bg: SpendlyColors.secondarySoft,
  },
  {
    value: 'Other',
    label: 'Other',
    icon: 'cash-outline',
    color: SpendlyColors.textSecondary,
    bg: SpendlyColors.background,
  },
];

export function getIncomeCategoryMeta(category: string): IncomeCategoryMeta {
  return (
    INCOME_CATEGORIES.find((item) => item.value === category) ??
    INCOME_CATEGORIES[INCOME_CATEGORIES.length - 1]
  );
}

export const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: 'Bank Transfer', label: 'Bank Transfer', icon: 'business-outline' },
  { value: 'UPI', label: 'UPI', icon: 'phone-portrait-outline' },
  { value: 'Cash', label: 'Cash', icon: 'cash-outline' },
  { value: 'Credit Card', label: 'Credit Card', icon: 'card-outline' },
  { value: 'Other', label: 'Other', icon: 'ellipsis-horizontal-circle-outline' },
];

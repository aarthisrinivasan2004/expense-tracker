import AsyncStorage from '@react-native-async-storage/async-storage';

import { AppPreferences, CurrencyCode } from '@/types/preferences';

const STORAGE_KEY = 'spendly_preferences_v1';

export const CURRENCY_CONFIGS: Record<
  CurrencyCode,
  { code: CurrencyCode; symbol: string; name: string }
> = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee (₹)' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar ($)' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro (€)' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound (£)' },
  SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar (S$)' },
};

export const DEFAULT_PREFERENCES: AppPreferences = {
  themeMode: 'light',
  currency: 'INR',
  dateFormat: 'DD/MM/YYYY',
  firstDayOfWeek: 'monday',
  language: 'English',
  numberFormat: 'indian',
  biometricEnabled: false,
  dailyReminderHour: 20,
  dailyReminderMinute: 0,
  notifications: {
    budgetAlerts: true,
    dailyReminders: false,
    weeklySummaries: true,
    monthlyReports: true,
    transactionNotifications: true,
  },
};

export const preferencesService = {
  async getPreferences(): Promise<AppPreferences> {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    try {
      const parsed = JSON.parse(raw) as Partial<AppPreferences>;
      return {
        ...DEFAULT_PREFERENCES,
        ...parsed,
        notifications: {
          ...DEFAULT_PREFERENCES.notifications,
          ...(parsed.notifications ?? {}),
        },
      };
    } catch {
      return { ...DEFAULT_PREFERENCES };
    }
  },

  async savePreferences(prefs: AppPreferences): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  },

  async clearPreferences(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEY);
  },
};

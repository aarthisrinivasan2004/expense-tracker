export type ThemeMode = 'light' | 'dark' | 'system';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'SGD';

export type DateFormatOption = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';

export type FirstDayOfWeek = 'monday' | 'sunday';

export type LanguageOption = 'English' | 'Hindi' | 'Tamil';

export type NumberFormatOption = 'indian' | 'international';

export interface NotificationPreferences {
  budgetAlerts: boolean;
  dailyReminders: boolean;
  weeklySummaries: boolean;
  monthlyReports: boolean;
  transactionNotifications: boolean;
}

export interface AppPreferences {
  themeMode: ThemeMode;
  currency: CurrencyCode;
  dateFormat: DateFormatOption;
  firstDayOfWeek: FirstDayOfWeek;
  language: LanguageOption;
  numberFormat: NumberFormatOption;
  biometricEnabled: boolean;
  dailyReminderHour: number;
  dailyReminderMinute: number;
  notifications: NotificationPreferences;
}

export type NotificationType =
  | 'budget_alert'
  | 'transaction'
  | 'daily_reminder'
  | 'weekly_summary'
  | 'monthly_summary'
  | 'system';

export type NotificationReadFilter = 'all' | 'unread' | 'read';

export interface SpendlyNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  relatedTransactionId?: string;
  relatedBudgetId?: string;
  budgetPeriod?: string;
  dedupKey?: string;
}

export type CreateNotificationInput = Omit<
  SpendlyNotification,
  'id' | 'isRead' | 'createdAt'
>;

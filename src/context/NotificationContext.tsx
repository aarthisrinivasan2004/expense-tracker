import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useBudgets } from '@/context/BudgetContext';
import { usePreferences } from '@/context/PreferencesContext';
import {
  setTransactionEventListener,
  TransactionEventAction,
  useTransactions,
} from '@/context/TransactionContext';
import {
  cancelDailyReminderSchedule,
  scheduleDailyReminderNotification,
  sendLocalNotificationIfPermitted,
} from '@/services/localNotificationService';
import {
  buildMonthlySummaryNotification,
  buildWeeklySummaryNotification,
  notificationService,
} from '@/services/notificationService';
import { formatINR } from '@/services/transactionService';
import { SpendlyNotification } from '@/types/notification';
import { Transaction } from '@/types/transaction';

interface NotificationContextValue {
  notifications: SpendlyNotification[];
  unreadCount: number;
  isLoading: boolean;
  refreshNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  clearAllNotifications: () => Promise<void>;
  syncDailyReminder: (
    enabled: boolean,
    hour: number,
    minute: number
  ) => Promise<{ scheduled: boolean; permissionGranted: boolean }>;
  generateWeeklySummaryNow: () => Promise<boolean>;
  generateMonthlySummaryNow: () => Promise<boolean>;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined
);

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { preferences } = usePreferences();
  const { transactions, isLoading: txLoading } = useTransactions();
  const { alerts, budgets, isLoading: bdgLoading } = useBudgets();

  const [notifications, setNotifications] = useState<SpendlyNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const prefsRef = useRef(preferences);
  prefsRef.current = preferences;

  const refreshNotifications = useCallback(async () => {
    const items = await notificationService.getNotifications();
    setNotifications(items);
  }, []);

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      try {
        const items = await notificationService.getNotifications();
        if (mounted) setNotifications(items);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  // Listen to transaction CRUD events
  useEffect(() => {
    const handler = async (
      action: TransactionEventAction,
      txn: Transaction
    ) => {
      if (!prefsRef.current.notifications.transactionNotifications) return;

      const typeLabel = txn.type === 'income' ? 'Income' : 'Expense';
      const amountStr = formatINR(txn.amount);
      let title = '';
      let message = '';

      if (action === 'added') {
        title = `${typeLabel} Added`;
        message = `${typeLabel} "${txn.title}" of ${amountStr} added successfully.`;
      } else if (action === 'edited') {
        title = `${typeLabel} Updated`;
        message = `${typeLabel} "${txn.title}" (${amountStr}) was updated.`;
      } else {
        title = `${typeLabel} Deleted`;
        message = `${typeLabel} "${txn.title}" (${amountStr}) was deleted.`;
      }

      const created = await notificationService.addNotification({
        title,
        message,
        type: 'transaction',
        relatedTransactionId: action === 'deleted' ? undefined : txn.id,
      });

      if (created) {
        await refreshNotifications();
        await sendLocalNotificationIfPermitted(title, message, {
          type: 'transaction',
          relatedTransactionId: created.relatedTransactionId,
        });
      }
    };

    setTransactionEventListener(handler);
    return () => {
      setTransactionEventListener(null);
    };
  }, [refreshNotifications]);

  // Evaluate budget threshold alerts without duplicates
  useEffect(() => {
    if (txLoading || bdgLoading) return;
    if (!preferences.notifications.budgetAlerts) return;
    if (alerts.length === 0) return;

    let cancelled = false;
    async function syncBudgetAlerts() {
      let addedAny = false;
      for (const alert of alerts) {
        const budget = budgets.find((b) => b.id === alert.budgetId);
        const periodKey = budget
          ? `${budget.startDate.slice(0, 10)}_${budget.endDate.slice(0, 10)}`
          : 'current';
        const dedupKey = `budget_${alert.budgetId}_${alert.threshold}_${periodKey}`;

        const created = await notificationService.addNotification({
          title: `${alert.budgetName} • ${alert.title}`,
          message: `${alert.message} (${formatINR(alert.spent)} of ${formatINR(alert.limit)})`,
          type: 'budget_alert',
          relatedBudgetId: alert.budgetId,
          budgetPeriod: periodKey,
          dedupKey,
        });

        if (created) {
          addedAny = true;
          await sendLocalNotificationIfPermitted(
            created.title,
            created.message,
            {
              type: 'budget_alert',
              relatedBudgetId: alert.budgetId,
            }
          );
        }
      }
      if (addedAny && !cancelled) {
        await refreshNotifications();
      }
    }

    syncBudgetAlerts();
    return () => {
      cancelled = true;
    };
  }, [
    alerts,
    budgets,
    txLoading,
    bdgLoading,
    preferences.notifications.budgetAlerts,
    refreshNotifications,
  ]);

  // Listen for OS notification taps
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data as {
          type?: string;
          relatedBudgetId?: string;
          relatedTransactionId?: string;
        };

        if (data?.type === 'budget_alert' && data.relatedBudgetId) {
          router.push(`/budget/${data.relatedBudgetId}`);
        } else if (data?.type === 'transaction' && data.relatedTransactionId) {
          router.push(`/transaction/${data.relatedTransactionId}`);
        } else if (
          data?.type === 'weekly_summary' ||
          data?.type === 'monthly_summary'
        ) {
          router.push('/(tabs)/analytics');
        } else {
          router.push('/(tabs)');
        }
      }
    );

    return () => {
      subscription.remove();
    };
  }, [router]);

  const markAsRead = useCallback(
    async (id: string) => {
      await notificationService.markAsRead(id);
      await refreshNotifications();
    },
    [refreshNotifications]
  );

  const markAllAsRead = useCallback(async () => {
    await notificationService.markAllAsRead();
    await refreshNotifications();
  }, [refreshNotifications]);

  const deleteNotification = useCallback(
    async (id: string) => {
      await notificationService.deleteNotification(id);
      await refreshNotifications();
    },
    [refreshNotifications]
  );

  const clearAllNotifications = useCallback(async () => {
    await notificationService.clearAllNotifications();
    await refreshNotifications();
  }, [refreshNotifications]);

  const syncDailyReminder = useCallback(
    async (enabled: boolean, hour: number, minute: number) => {
      if (!enabled) {
        await cancelDailyReminderSchedule();
        return { scheduled: false, permissionGranted: true };
      }

      const todayStr = new Date().toISOString().slice(0, 10);
      const todaySpent = transactions
        .filter((t) => t.type === 'expense' && t.date.slice(0, 10) === todayStr)
        .reduce((s, t) => s + t.amount, 0);

      const formatted = todaySpent > 0 ? formatINR(todaySpent) : undefined;
      return scheduleDailyReminderNotification(hour, minute, formatted);
    },
    [transactions]
  );

  const generateWeeklySummaryNow = useCallback(async () => {
    if (!preferences.notifications.weeklySummaries) return false;
    const input = buildWeeklySummaryNotification(transactions);
    // Allow manual re-generation by omitting dedupKey when triggered on demand
    const created = await notificationService.addNotification({
      ...input,
      dedupKey: undefined,
    });
    if (created) {
      await refreshNotifications();
      await sendLocalNotificationIfPermitted(created.title, created.message, {
        type: 'weekly_summary',
      });
      return true;
    }
    return false;
  }, [
    preferences.notifications.weeklySummaries,
    transactions,
    refreshNotifications,
  ]);

  const generateMonthlySummaryNow = useCallback(async () => {
    if (!preferences.notifications.monthlyReports) return false;
    const input = buildMonthlySummaryNotification(transactions, budgets);
    const created = await notificationService.addNotification({
      ...input,
      dedupKey: undefined,
    });
    if (created) {
      await refreshNotifications();
      await sendLocalNotificationIfPermitted(created.title, created.message, {
        type: 'monthly_summary',
      });
      return true;
    }
    return false;
  }, [
    preferences.notifications.monthlyReports,
    transactions,
    budgets,
    refreshNotifications,
  ]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const value = useMemo<NotificationContextValue>(
    () => ({
      notifications,
      unreadCount,
      isLoading,
      refreshNotifications,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      clearAllNotifications,
      syncDailyReminder,
      generateWeeklySummaryNow,
      generateMonthlySummaryNow,
    }),
    [
      notifications,
      unreadCount,
      isLoading,
      refreshNotifications,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      clearAllNotifications,
      syncDailyReminder,
      generateWeeklySummaryNow,
      generateMonthlySummaryNow,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error(
      'useNotifications must be used within a NotificationProvider'
    );
  }
  return ctx;
}

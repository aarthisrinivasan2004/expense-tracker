import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { SpendlyColors } from '@/constants/spendlyTheme';

const ANDROID_CHANNEL_ID = 'spendly-default';
const DAILY_REMINDER_ID_PREFIX = 'spendly-daily-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function configureNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Spendly Alerts & Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 200, 150, 200],
      lightColor: SpendlyColors.primary,
    });
  } catch {
    // Ignore channel setup errors on unsupported environments
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    await configureNotificationChannel();
    const existing = await Notifications.getPermissionsAsync();
    if (existing.status === 'granted') {
      return true;
    }
    const requested = await Notifications.requestPermissionsAsync();
    return requested.status === 'granted';
  } catch {
    return false;
  }
}

export async function getNotificationPermissionStatus(): Promise<
  'granted' | 'denied' | 'undetermined'
> {
  if (Platform.OS === 'web') return 'denied';
  try {
    const res = await Notifications.getPermissionsAsync();
    if (res.status === 'granted') return 'granted';
    if (res.status === 'denied') return 'denied';
    return 'undetermined';
  } catch {
    return 'denied';
  }
}

export async function cancelDailyReminderSchedule(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of scheduled) {
      if (
        item.identifier.startsWith(DAILY_REMINDER_ID_PREFIX) ||
        item.content.data?.type === 'daily_reminder'
      ) {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }
  } catch {
    // Ignore on unsupported environments
  }
}

export async function scheduleDailyReminderNotification(
  hour: number,
  minute: number,
  todaySpentFormatted?: string
): Promise<{ scheduled: boolean; permissionGranted: boolean }> {
  if (Platform.OS === 'web') {
    return { scheduled: false, permissionGranted: false };
  }

  const granted = await requestNotificationPermission();
  if (!granted) {
    return { scheduled: false, permissionGranted: false };
  }

  await cancelDailyReminderSchedule();

  const body = todaySpentFormatted
    ? `Don't forget to track your expenses today! Today's spending: ${todaySpentFormatted}.`
    : "Don't forget to track your expenses today!";

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Daily Expense Reminder',
        body,
        data: { type: 'daily_reminder' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: Platform.OS === 'android' ? ANDROID_CHANNEL_ID : undefined,
      },
    });
    return { scheduled: true, permissionGranted: true };
  } catch {
    return { scheduled: false, permissionGranted: true };
  }
}

export async function sendLocalNotificationIfPermitted(
  title: string,
  body: string,
  data?: Record<string, unknown>
): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const status = await getNotificationPermissionStatus();
    if (status !== 'granted') return;

    await configureNotificationChannel();
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: data ?? {},
      },
      trigger: null,
    });
  } catch {
    // Graceful no-op if local notification fails
  }
}

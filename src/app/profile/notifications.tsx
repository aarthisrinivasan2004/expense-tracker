import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useNotifications } from '@/context/NotificationContext';
import { usePreferences } from '@/context/PreferencesContext';
import { NotificationPreferences } from '@/types/preferences';

const TOGGLES: {
  key: keyof NotificationPreferences;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    key: 'budgetAlerts',
    title: 'Budget Alerts',
    description: 'Notify when spending reaches 50%, 75%, 90%, or 100% thresholds.',
    icon: 'pie-chart-outline',
  },
  {
    key: 'dailyReminders',
    title: 'Daily Spending Reminders',
    description: 'Schedule a daily local reminder to log your expenses.',
    icon: 'alarm-outline',
  },
  {
    key: 'weeklySummaries',
    title: 'Weekly Spending Summaries',
    description: 'Weekly digest of income, expenses, and savings.',
    icon: 'calendar-outline',
  },
  {
    key: 'monthlyReports',
    title: 'Monthly Financial Reports',
    description: 'End-of-month financial report summary.',
    icon: 'document-text-outline',
  },
  {
    key: 'transactionNotifications',
    title: 'Transaction Notifications',
    description: 'Alerts when transactions are added, edited, or deleted.',
    icon: 'swap-vertical-outline',
  },
];

const REMINDER_TIMES = [
  { label: '9:00 AM', hour: 9, minute: 0 },
  { label: '1:00 PM', hour: 13, minute: 0 },
  { label: '8:00 PM', hour: 20, minute: 0 },
  { label: '9:30 PM', hour: 21, minute: 30 },
];

export default function NotificationPreferencesScreen() {
  const router = useRouter();
  const {
    preferences,
    colors,
    updatePreferences,
    updateNotificationPreferences,
  } = usePreferences();
  const {
    syncDailyReminder,
    generateWeeklySummaryNow,
    generateMonthlySummaryNow,
  } = useNotifications();

  const handleToggle = async (
    key: keyof NotificationPreferences,
    val: boolean
  ) => {
    if (key === 'dailyReminders') {
      const res = await syncDailyReminder(
        val,
        preferences.dailyReminderHour,
        preferences.dailyReminderMinute
      );
      if (val && !res.permissionGranted) {
        Alert.alert(
          'Notification Permission Denied',
          'Device notification permission was denied. Enable notifications in your system settings to schedule daily reminders.'
        );
        return;
      }
    }
    await updateNotificationPreferences({ [key]: val });
  };

  const handleSelectTime = async (hour: number, minute: number) => {
    await updatePreferences({
      dailyReminderHour: hour,
      dailyReminderMinute: minute,
    });
    if (preferences.notifications.dailyReminders) {
      await syncDailyReminder(true, hour, minute);
    }
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Notification Preferences
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Control alerts, scheduled reminders, and financial summaries.
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card },
          SpendlyShadows.card,
        ]}>
        {TOGGLES.map((item, idx) => {
          const enabled = preferences.notifications[item.key];
          const isLast = idx === TOGGLES.length - 1;
          return (
            <View
              key={item.key}
              style={[
                styles.row,
                !isLast && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.background,
                },
              ]}>
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: colors.primarySoft },
                ]}>
                <Ionicons
                  name={item.icon}
                  size={19}
                  color={SpendlyColors.primary}
                />
              </View>
              <View style={styles.body}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>
                  {item.title}
                </Text>
                <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>
                  {item.description}
                </Text>
              </View>
              <Switch
                value={enabled}
                onValueChange={(val) => handleToggle(item.key, val)}
                trackColor={{
                  false: colors.border,
                  true: SpendlyColors.primaryLight,
                }}
                thumbColor={
                  enabled ? SpendlyColors.primary : SpendlyColors.white
                }
              />
            </View>
          );
        })}
      </View>

      {preferences.notifications.dailyReminders ? (
        <View
          style={[
            styles.timeCard,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Daily Reminder Time
          </Text>
          <View style={styles.timeRow}>
            {REMINDER_TIMES.map((rt) => {
              const active =
                preferences.dailyReminderHour === rt.hour &&
                preferences.dailyReminderMinute === rt.minute;
              return (
                <Pressable
                  key={rt.label}
                  onPress={() => handleSelectTime(rt.hour, rt.minute)}
                  style={[
                    styles.timeChip,
                    {
                      backgroundColor: active
                        ? SpendlyColors.primary
                        : colors.background,
                      borderColor: active
                        ? SpendlyColors.primary
                        : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.timeText,
                      { color: active ? SpendlyColors.white : colors.text },
                    ]}>
                    {rt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      <View
        style={[
          styles.timeCard,
          { backgroundColor: colors.card },
          SpendlyShadows.card,
        ]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          Generate Summaries Now
        </Text>
        <View style={styles.summaryBtns}>
          <Pressable
            onPress={async () => {
              const ok = await generateWeeklySummaryNow();
              Alert.alert(
                ok ? 'Weekly Summary Created' : 'Weekly Summaries Disabled',
                ok
                  ? 'Check the Notification Center to view your weekly summary.'
                  : 'Enable Weekly Spending Summaries above to generate this alert.'
              );
            }}
            style={[
              styles.summaryBtn,
              { backgroundColor: colors.primarySoft },
            ]}>
            <Text style={styles.summaryBtnText}>Weekly Summary</Text>
          </Pressable>

          <Pressable
            onPress={async () => {
              const ok = await generateMonthlySummaryNow();
              Alert.alert(
                ok ? 'Monthly Report Created' : 'Monthly Reports Disabled',
                ok
                  ? 'Check the Notification Center to view your monthly report.'
                  : 'Enable Monthly Financial Reports above to generate this alert.'
              );
            }}
            style={[
              styles.summaryBtn,
              { backgroundColor: colors.incomeSoft },
            ]}>
            <Text
              style={[
                styles.summaryBtnText,
                { color: SpendlyColors.income },
              ]}>
              Monthly Report
            </Text>
          </Pressable>
        </View>
      </View>
    </AuthScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: SpendlySpacing.xl,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 26,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 14.5,
  },
  card: {
    borderRadius: SpendlyRadius.xl,
    paddingHorizontal: SpendlySpacing.lg,
    marginBottom: SpendlySpacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SpendlySpacing.md,
    gap: SpendlySpacing.md,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14.5,
  },
  rowDesc: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  timeCard: {
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.md,
    marginBottom: SpendlySpacing.lg,
  },
  cardTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 15,
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
  },
  timeChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: SpendlyRadius.md,
    borderWidth: 1.5,
  },
  timeText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12.5,
  },
  summaryBtns: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
  },
  summaryBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: SpendlyRadius.md,
    alignItems: 'center',
  },
  summaryBtnText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.primary,
  },
});

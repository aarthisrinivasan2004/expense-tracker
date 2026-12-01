import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { usePreferences } from '@/context/PreferencesContext';
import { formatRelativeTimestamp } from '@/services/notificationService';
import { NotificationType, SpendlyNotification } from '@/types/notification';

interface NotificationCardProps {
  notification: SpendlyNotification;
  onPress: () => void;
  onDelete: () => void;
}

const TYPE_META: Record<
  NotificationType,
  {
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    bg: string;
    label: string;
  }
> = {
  budget_alert: {
    icon: 'warning-outline',
    color: SpendlyColors.secondary,
    bg: SpendlyColors.secondarySoft,
    label: 'Budget Alert',
  },
  transaction: {
    icon: 'swap-vertical-outline',
    color: SpendlyColors.income,
    bg: SpendlyColors.incomeSoft,
    label: 'Transaction',
  },
  daily_reminder: {
    icon: 'alarm-outline',
    color: SpendlyColors.primary,
    bg: SpendlyColors.primarySoft,
    label: 'Reminder',
  },
  weekly_summary: {
    icon: 'bar-chart-outline',
    color: '#4E6AF3',
    bg: '#EDF0FF',
    label: 'Weekly Summary',
  },
  monthly_summary: {
    icon: 'document-text-outline',
    color: '#0D9488',
    bg: '#E6FFFA',
    label: 'Monthly Report',
  },
  system: {
    icon: 'settings-outline',
    color: SpendlyColors.textSecondary,
    bg: SpendlyColors.background,
    label: 'System',
  },
};

export function NotificationCard({
  notification,
  onPress,
  onDelete,
}: NotificationCardProps) {
  const { colors } = usePreferences();
  const meta = TYPE_META[notification.type] ?? TYPE_META.system;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: !notification.isRead
            ? SpendlyColors.primary
            : colors.border,
        },
        !notification.isRead && styles.unreadBorder,
        SpendlyShadows.card,
        pressed && styles.pressed,
      ]}>
      <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
        <Ionicons name={meta.icon} size={20} color={meta.color} />
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={[styles.typeBadge, { backgroundColor: meta.bg }]}>
            <Text style={[styles.typeText, { color: meta.color }]}>
              {meta.label}
            </Text>
          </View>
          <View style={styles.timeRow}>
            {!notification.isRead ? <View style={styles.unreadDot} /> : null}
            <Text style={[styles.timeText, { color: colors.textMuted }]}>
              {formatRelativeTimestamp(notification.createdAt)}
            </Text>
          </View>
        </View>

        <Text
          style={[
            styles.title,
            { color: colors.text },
            !notification.isRead && styles.titleUnread,
          ]}>
          {notification.title}
        </Text>

        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {notification.message}
        </Text>
      </View>

      <Pressable
        onPress={onDelete}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Delete notification"
        style={styles.deleteBtn}>
        <Ionicons name="trash-outline" size={17} color={colors.textMuted} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: SpendlyRadius.lg,
    padding: SpendlySpacing.lg,
    gap: SpendlySpacing.md,
    borderWidth: 1,
  },
  unreadBorder: {
    borderWidth: 1.5,
  },
  pressed: {
    opacity: 0.82,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: SpendlyRadius.full,
  },
  typeText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 10.5,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: SpendlyColors.primary,
  },
  timeText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
  },
  title: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14.5,
  },
  titleUnread: {
    fontFamily: SpendlyFonts.bold,
  },
  message: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  deleteBtn: {
    padding: 4,
  },
});

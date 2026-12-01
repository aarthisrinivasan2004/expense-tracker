import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NotificationCard } from '@/components/notifications/NotificationCard';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useNotifications } from '@/context/NotificationContext';
import { usePreferences } from '@/context/PreferencesContext';
import {
  NotificationReadFilter,
  NotificationType,
  SpendlyNotification,
} from '@/types/notification';

const READ_FILTERS: { key: NotificationReadFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'read', label: 'Read' },
];

const TYPE_FILTERS: { key: NotificationType | 'all'; label: string }[] = [
  { key: 'all', label: 'All Types' },
  { key: 'budget_alert', label: 'Budget Alerts' },
  { key: 'transaction', label: 'Transactions' },
  { key: 'weekly_summary', label: 'Weekly' },
  { key: 'monthly_summary', label: 'Monthly' },
  { key: 'daily_reminder', label: 'Reminders' },
];

export default function NotificationCenterScreen() {
  const router = useRouter();
  const { colors } = usePreferences();
  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
  } = useNotifications();

  const [readFilter, setReadFilter] = useState<NotificationReadFilter>('all');
  const [typeFilter, setTypeFilter] = useState<NotificationType | 'all'>('all');

  const filtered = useMemo(() => {
    return notifications.filter((item) => {
      if (readFilter === 'unread' && item.isRead) return false;
      if (readFilter === 'read' && !item.isRead) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      return true;
    });
  }, [notifications, readFilter, typeFilter]);

  const handlePressNotification = async (item: SpendlyNotification) => {
    if (!item.isRead) {
      await markAsRead(item.id);
    }

    if (item.type === 'budget_alert' && item.relatedBudgetId) {
      router.push(`/budget/${item.relatedBudgetId}`);
    } else if (item.type === 'transaction' && item.relatedTransactionId) {
      router.push(`/transaction/${item.relatedTransactionId}`);
    } else if (
      item.type === 'weekly_summary' ||
      item.type === 'monthly_summary'
    ) {
      router.push('/(tabs)/analytics');
    } else if (item.type === 'daily_reminder') {
      router.push('/(tabs)');
    } else if (item.type === 'system') {
      router.push('/profile/notifications');
    }
  };

  const handleClearAll = () => {
    if (notifications.length === 0) return;
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to remove all notifications from your history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => clearAllNotifications(),
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Pressable
                onPress={() => router.back()}
                style={[
                  styles.backBtn,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  SpendlyShadows.card,
                ]}>
                <Ionicons name="chevron-back" size={20} color={colors.text} />
              </Pressable>
              <View>
                <Text style={[styles.title, { color: colors.text }]}>
                  Notifications
                </Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                  {unreadCount} unread
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => router.push('/profile/notifications')}
              style={[
                styles.settingsBtn,
                { backgroundColor: colors.card, borderColor: colors.border },
                SpendlyShadows.card,
              ]}>
              <Ionicons
                name="settings-outline"
                size={19}
                color={colors.text}
              />
            </Pressable>
          </View>

          {notifications.length > 0 ? (
            <View style={styles.bulkActions}>
              <Pressable
                onPress={markAllAsRead}
                disabled={unreadCount === 0}
                style={[
                  styles.bulkBtn,
                  { backgroundColor: colors.primarySoft },
                  unreadCount === 0 && styles.disabled,
                ]}>
                <Ionicons
                  name="checkmark-done-outline"
                  size={15}
                  color={SpendlyColors.primary}
                />
                <Text style={styles.bulkPrimaryText}>Mark All Read</Text>
              </Pressable>

              <Pressable
                onPress={handleClearAll}
                style={[
                  styles.bulkBtn,
                  { backgroundColor: colors.errorSoft },
                ]}>
                <Ionicons
                  name="trash-outline"
                  size={15}
                  color={SpendlyColors.error}
                />
                <Text style={styles.bulkDangerText}>Clear All</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Read Filter */}
          <View
            style={[
              styles.segmentBar,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}>
            {READ_FILTERS.map((rf) => {
              const active = rf.key === readFilter;
              return (
                <Pressable
                  key={rf.key}
                  onPress={() => setReadFilter(rf.key)}
                  style={[
                    styles.segmentPill,
                    active && { backgroundColor: SpendlyColors.primary },
                  ]}>
                  <Text
                    style={[
                      styles.segmentText,
                      {
                        color: active
                          ? SpendlyColors.white
                          : colors.textSecondary,
                      },
                    ]}>
                    {rf.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Type Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.typeRow}>
            {TYPE_FILTERS.map((tf) => {
              const active = tf.key === typeFilter;
              return (
                <Pressable
                  key={tf.key}
                  onPress={() => setTypeFilter(tf.key)}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: active
                        ? SpendlyColors.primary
                        : colors.card,
                      borderColor: active
                        ? SpendlyColors.primary
                        : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.typeChipText,
                      {
                        color: active
                          ? SpendlyColors.white
                          : colors.textSecondary,
                      },
                    ]}>
                    {tf.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {isLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator size="large" color={SpendlyColors.primary} />
            </View>
          ) : filtered.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card },
                SpendlyShadows.card,
              ]}>
              <View
                style={[
                  styles.emptyIcon,
                  { backgroundColor: colors.primarySoft },
                ]}>
                <Ionicons
                  name="notifications-off-outline"
                  size={28}
                  color={SpendlyColors.primary}
                />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No notifications
              </Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Budget alerts, transaction updates, and spending summaries will appear here.
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {filtered.map((item) => (
                <NotificationCard
                  key={item.id}
                  notification={item}
                  onPress={() => handlePressNotification(item)}
                  onDelete={() => deleteNotification(item.id)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SpendlySpacing.lg,
    paddingTop: SpendlySpacing.md,
    paddingBottom: SpendlySpacing.xxl,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: 540,
    gap: SpendlySpacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: SpendlyRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: SpendlyRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 24,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12.5,
  },
  bulkActions: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
  },
  bulkBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: SpendlyRadius.md,
  },
  bulkPrimaryText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.primary,
  },
  bulkDangerText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.error,
  },
  disabled: {
    opacity: 0.45,
  },
  segmentBar: {
    flexDirection: 'row',
    borderRadius: SpendlyRadius.md,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: SpendlyRadius.sm,
    alignItems: 'center',
  },
  segmentText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
  },
  typeRow: {
    gap: SpendlySpacing.sm,
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: SpendlyRadius.full,
    borderWidth: 1,
  },
  typeChipText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
  },
  loadingState: {
    paddingVertical: SpendlySpacing.xxl,
    alignItems: 'center',
  },
  emptyCard: {
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xxl,
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
  },
  emptySub: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
  list: {
    gap: SpendlySpacing.md,
  },
});

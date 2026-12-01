import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BalanceCard } from '@/components/dashboard/BalanceCard';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { ExpenseOverview } from '@/components/dashboard/ExpenseOverview';
import { QuickActionKey, QuickActions } from '@/components/dashboard/QuickActions';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useAuth } from '@/context/AuthContext';
import { useTransactions } from '@/context/TransactionContext';
import {
  buildExpenseOverview,
  calculateFinancialSummary,
  getRecentTransactions,
} from '@/services/transactionService';
import { OverviewPeriod, Transaction } from '@/types/transaction';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { transactions, isLoading, refreshTransactions } = useTransactions();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<OverviewPeriod>('weekly');
  const [notifVisible, setNotifVisible] = useState(false);
  const [hasUnreadNotif, setHasUnreadNotif] = useState(true);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refreshTransactions();
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshTransactions]);

  const summary = useMemo(
    () => calculateFinancialSummary(transactions),
    [transactions]
  );

  const overviewData = useMemo(
    () => buildExpenseOverview(transactions, selectedPeriod),
    [transactions, selectedPeriod]
  );

  const recentTransactions = useMemo(
    () => getRecentTransactions(transactions, 5),
    [transactions]
  );

  const handleQuickAction = (action: QuickActionKey) => {
    if (action === 'add-income') {
      router.push('/income/add');
      return;
    }

    if (action === 'add-expense') {
      router.push('/expense/add');
      return;
    }

    if (action === 'view-reports') {
      router.push('/(tabs)/analytics');
      return;
    }

    Alert.alert(
      'Transfer',
      'Account transfers will be available in an upcoming module.'
    );
  };

  const handleOpenNotifications = () => {
    setHasUnreadNotif(false);
    setNotifVisible(true);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={SpendlyColors.primary} />
          <Text style={styles.loadingText}>Loading your finances...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={SpendlyColors.primary}
              colors={[SpendlyColors.primary]}
            />
          }>
          <View style={styles.inner}>
            <DashboardHeader
              userName={user?.fullName ?? 'Alex Morgan'}
              hasUnreadNotifications={hasUnreadNotif}
              onPressProfile={() => router.push('/(tabs)/profile')}
              onPressNotifications={handleOpenNotifications}
            />

            <BalanceCard summary={summary} />

            <QuickActions onSelectAction={handleQuickAction} />

            <ExpenseOverview
              data={overviewData}
              selectedPeriod={selectedPeriod}
              onChangePeriod={setSelectedPeriod}
              onPressManageExpenses={() => router.push('/expense')}
            />

            <RecentTransactions
              transactions={recentTransactions}
              onPressViewAll={() => router.push('/(tabs)/transactions')}
              onPressTransaction={(txn: Transaction) => {
                if (txn.type === 'income') {
                  router.push(`/income/${txn.id}`);
                } else {
                  router.push(`/expense/${txn.id}`);
                }
              }}
            />
          </View>
        </ScrollView>
      )}

      <Modal
        visible={notifVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setNotifVisible(false)}>
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setNotifVisible(false)}>
          <Pressable style={[styles.modalCard, SpendlyShadows.card]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notifications</Text>
              <Pressable onPress={() => setNotifVisible(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color={SpendlyColors.textSecondary} />
              </Pressable>
            </View>
            <View style={styles.notifItem}>
              <View style={styles.notifIcon}>
                <Ionicons
                  name="sparkles-outline"
                  size={18}
                  color={SpendlyColors.primary}
                />
              </View>
              <View style={styles.notifBody}>
                <Text style={styles.notifItemTitle}>Welcome to Spendly!</Text>
                <Text style={styles.notifItemText}>
                  Budget alerts and smart spending reminders will appear here in Module 9.
                </Text>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: SpendlyColors.background,
  },
  loadingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpendlySpacing.md,
  },
  loadingText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 14,
    color: SpendlyColors.textSecondary,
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
    gap: SpendlySpacing.xl,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(37, 36, 58, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SpendlySpacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 18,
    color: SpendlyColors.text,
  },
  notifItem: {
    flexDirection: 'row',
    gap: SpendlySpacing.md,
    backgroundColor: SpendlyColors.primarySoft,
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
  },
  notifIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: SpendlyColors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBody: {
    flex: 1,
    gap: 3,
  },
  notifItemTitle: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14,
    color: SpendlyColors.text,
  },
  notifItemText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12.5,
    lineHeight: 18,
    color: SpendlyColors.textSecondary,
  },
});

import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { BudgetProgressBar } from '@/components/budget/BudgetProgressBar';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useAuth } from '@/context/AuthContext';
import { useBudgets } from '@/context/BudgetContext';
import { useNotifications } from '@/context/NotificationContext';
import { useTransactions } from '@/context/TransactionContext';
import {
  buildExpenseOverview,
  calculateFinancialSummary,
  formatINR,
  getRecentTransactions,
} from '@/services/transactionService';
import { OverviewPeriod, Transaction } from '@/types/transaction';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { transactions, isLoading, refreshTransactions } = useTransactions();
  const { overallSummary: budgetSummary, refreshBudgets } = useBudgets();
  const { unreadCount, refreshNotifications } = useNotifications();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<OverviewPeriod>('weekly');

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refreshTransactions(),
        refreshBudgets(),
        refreshNotifications(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshTransactions, refreshBudgets, refreshNotifications]);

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
    router.push('/notifications');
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
              hasUnreadNotifications={unreadCount > 0}
              onPressProfile={() => router.push('/(tabs)/profile')}
              onPressNotifications={handleOpenNotifications}
            />

            <BalanceCard summary={summary} />

            <QuickActions onSelectAction={handleQuickAction} />

            <Pressable
              onPress={() => router.push('/(tabs)/budgets')}
              style={[styles.budgetCard, SpendlyShadows.card]}>
              <View style={styles.budgetTopRow}>
                <View>
                  <Text style={styles.budgetTitle}>Monthly Budget</Text>
                  <Text style={styles.budgetSub}>
                    {budgetSummary.activeCount > 0
                      ? `${formatINR(budgetSummary.totalSpent)} used of ${formatINR(budgetSummary.totalBudget)}`
                      : 'No active budgets yet'}
                  </Text>
                </View>
                <View style={styles.budgetPercentPill}>
                  <Text style={styles.budgetPercentText}>
                    {budgetSummary.usagePercent}%
                  </Text>
                </View>
              </View>

              <BudgetProgressBar
                usagePercent={budgetSummary.usagePercent}
                height={8}
              />

              <View style={styles.budgetBottomRow}>
                <Text style={styles.budgetStatText}>
                  Total: {formatINR(budgetSummary.totalBudget)}
                </Text>
                <Text
                  style={[
                    styles.budgetStatText,
                    budgetSummary.remainingBudget < 0
                      ? { color: SpendlyColors.error }
                      : null,
                  ]}>
                  {budgetSummary.remainingBudget < 0 ? 'Over: ' : 'Remaining: '}
                  {formatINR(Math.abs(budgetSummary.remainingBudget))}
                </Text>
              </View>
            </Pressable>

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
  budgetCard: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.md,
  },
  budgetTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  budgetTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
    color: SpendlyColors.text,
  },
  budgetSub: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
    marginTop: 2,
  },
  budgetPercentPill: {
    backgroundColor: SpendlyColors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: SpendlyRadius.full,
  },
  budgetPercentText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 12,
    color: SpendlyColors.primary,
  },
  budgetBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetStatText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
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

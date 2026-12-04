import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnalyticsSummaryGrid } from '@/components/analytics/AnalyticsSummaryGrid';
import { BudgetVsActualCard } from '@/components/analytics/BudgetVsActualCard';
import { ExpenseCategoryDonut } from '@/components/analytics/ExpenseCategoryDonut';
import { FinancialReportsCard } from '@/components/analytics/FinancialReportsCard';
import { IncomeAnalysisCard } from '@/components/analytics/IncomeAnalysisCard';
import { IncomeVsExpenseChart } from '@/components/analytics/IncomeVsExpenseChart';
import { SpendingTrendsCard } from '@/components/analytics/SpendingTrendsCard';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useBudgets } from '@/context/BudgetContext';
import { useTransactions } from '@/context/TransactionContext';
import {
  buildBudgetVsActualAnalysis,
  buildExpenseCategoryAnalysis,
  buildIncomeAnalysis,
  buildIncomeExpenseSeries,
  calculateAnalyticsSummary,
  calculateSpendingTrends,
  filterTransactionsByRange,
  resolveDateRange,
} from '@/services/analyticsService';
import {
  AnalyticsDateRangePreset,
  ComparisonGranularity,
} from '@/types/analytics';

export default function AnalyticsScreen() {
  const router = useRouter();
  const {
    transactions,
    isLoading: txLoading,
    refreshTransactions,
  } = useTransactions();
  const { budgets, isLoading: bdgLoading, refreshBudgets } = useBudgets();

  const [preset, setPreset] = useState<AnalyticsDateRangePreset>('this_month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [granularity, setGranularity] =
    useState<ComparisonGranularity>('weekly');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([refreshTransactions(), refreshBudgets()]);
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshTransactions, refreshBudgets]);

  const dateRange = useMemo(
    () => resolveDateRange(preset, customStart, customEnd),
    [preset, customStart, customEnd]
  );

  const rangeTransactions = useMemo(
    () => filterTransactionsByRange(transactions, dateRange),
    [transactions, dateRange]
  );

  const summary = useMemo(
    () => calculateAnalyticsSummary(rangeTransactions, dateRange),
    [rangeTransactions, dateRange]
  );

  const comparisonBuckets = useMemo(
    () => buildIncomeExpenseSeries(transactions, dateRange, granularity),
    [transactions, dateRange, granularity]
  );

  const categorySlices = useMemo(
    () => buildExpenseCategoryAnalysis(rangeTransactions),
    [rangeTransactions]
  );

  const spendingTrends = useMemo(
    () => calculateSpendingTrends(transactions, dateRange),
    [transactions, dateRange]
  );

  const budgetComparison = useMemo(
    () => buildBudgetVsActualAnalysis(budgets, transactions),
    [budgets, transactions]
  );

  const incomeAnalysis = useMemo(
    () => buildIncomeAnalysis(transactions, rangeTransactions),
    [transactions, rangeTransactions]
  );

  const isLoading = txLoading || bdgLoading;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={SpendlyColors.primary} />
          <Text style={styles.loadingText}>Computing analytics...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={SpendlyColors.primary}
              colors={[SpendlyColors.primary]}
            />
          }>
          <View style={styles.inner}>
            <View>
              <Text style={styles.title}>Analytics & Reports</Text>
              <Text style={styles.subtitle}>
                Real-time insights from your transactions & budgets
              </Text>
            </View>

            <AnalyticsSummaryGrid
              summary={summary}
              preset={preset}
              customStart={customStart}
              customEnd={customEnd}
              rangeLabel={dateRange.label}
              onChangePreset={setPreset}
              onChangeCustomStart={setCustomStart}
              onChangeCustomEnd={setCustomEnd}
            />

            <IncomeVsExpenseChart
              buckets={comparisonBuckets}
              granularity={granularity}
              onChangeGranularity={setGranularity}
            />

            <ExpenseCategoryDonut
              slices={categorySlices}
              onPressTransaction={(txn) =>
                router.push(`/transaction/${txn.id}`)
              }
            />

            <SpendingTrendsCard trends={spendingTrends} />

            <BudgetVsActualCard comparison={budgetComparison} />

            <IncomeAnalysisCard analysis={incomeAnalysis} />

            <FinancialReportsCard
              transactions={transactions}
              budgets={budgets}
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
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 26,
    color: SpendlyColors.text,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13.5,
    color: SpendlyColors.textSecondary,
    marginTop: 2,
  },
});

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TransactionFilters } from '@/components/transactions/TransactionFilters';
import { TransactionList } from '@/components/transactions/TransactionList';
import { TransactionSummaryCard } from '@/components/transactions/TransactionSummaryCard';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useTransactions } from '@/context/TransactionContext';
import {
  calculateFinancialSummary,
  filterAndSortTransactions,
} from '@/services/transactionService';
import { TransactionFilterState } from '@/types/transaction';

const INITIAL_FILTERS: TransactionFilterState = {
  searchQuery: '',
  type: 'all',
  dateFilter: 'all',
  startDate: '',
  endDate: '',
  category: 'All',
  paymentMethod: 'All',
  sortBy: 'newest',
};

export default function TransactionsScreen() {
  const router = useRouter();
  const { transactions, isLoading, refreshTransactions } = useTransactions();

  const [filters, setFilters] = useState<TransactionFilterState>(INITIAL_FILTERS);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refreshTransactions();
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshTransactions]);

  const filteredTransactions = useMemo(
    () => filterAndSortTransactions(transactions, filters),
    [transactions, filters]
  );

  const summary = useMemo(
    () => calculateFinancialSummary(filteredTransactions),
    [filteredTransactions]
  );

  const hasActiveFilters =
    filters.searchQuery.trim().length > 0 ||
    filters.type !== 'all' ||
    filters.dateFilter !== 'all' ||
    filters.category !== 'All' ||
    filters.paymentMethod !== 'All';

  const clearAllFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={SpendlyColors.primary} />
          <Text style={styles.loadingText}>Loading transactions...</Text>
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
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.title}>Transactions</Text>
                <Text style={styles.subtitle}>All income & expenses</Text>
              </View>
              <View style={styles.headerActions}>
                <Pressable
                  onPress={() => router.push('/income/add')}
                  accessibilityRole="button"
                  accessibilityLabel="Add income"
                  style={({ pressed }) => [
                    styles.quickBtn,
                    { backgroundColor: SpendlyColors.incomeSoft },
                    pressed && styles.pressed,
                  ]}>
                  <Ionicons name="add" size={16} color={SpendlyColors.income} />
                  <Text
                    style={[
                      styles.quickBtnText,
                      { color: SpendlyColors.income },
                    ]}>
                    Income
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/expense/add')}
                  accessibilityRole="button"
                  accessibilityLabel="Add expense"
                  style={({ pressed }) => [
                    styles.quickBtn,
                    { backgroundColor: SpendlyColors.secondarySoft },
                    pressed && styles.pressed,
                  ]}>
                  <Ionicons
                    name="remove"
                    size={16}
                    color={SpendlyColors.secondary}
                  />
                  <Text
                    style={[
                      styles.quickBtnText,
                      { color: SpendlyColors.secondary },
                    ]}>
                    Expense
                  </Text>
                </Pressable>
              </View>
            </View>

            <TransactionSummaryCard
              totalIncome={summary.totalIncome}
              totalExpenses={summary.totalExpenses}
              netBalance={summary.availableBalance}
              transactionCount={filteredTransactions.length}
            />

            <TransactionFilters
              filters={filters}
              onChange={setFilters}
              onClearAll={clearAllFilters}
              hasActiveFilters={hasActiveFilters}
            />

            <View style={styles.listSection}>
              <View style={styles.listHeader}>
                <Text style={styles.listTitle}>
                  History ({filteredTransactions.length})
                </Text>
                {hasActiveFilters ? (
                  <Pressable onPress={clearAllFilters} hitSlop={8}>
                    <Text style={styles.resetText}>Clear All</Text>
                  </Pressable>
                ) : null}
              </View>

              <TransactionList
                transactions={filteredTransactions}
                onPressItem={(item) => router.push(`/transaction/${item.id}`)}
                hasActiveFilters={hasActiveFilters}
                onClearFilters={clearAllFilters}
              />
            </View>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpendlySpacing.sm,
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
  headerActions: {
    flexDirection: 'row',
    gap: SpendlySpacing.xs,
  },
  quickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: SpendlyRadius.md,
  },
  quickBtnText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
  listSection: {
    gap: SpendlySpacing.md,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
  },
  resetText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.primary,
  },
});

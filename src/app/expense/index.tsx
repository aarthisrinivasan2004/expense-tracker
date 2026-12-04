import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExpenseList } from '@/components/expense/ExpenseList';
import { ExpenseSummaryCard } from '@/components/expense/ExpenseSummaryCard';
import {
  EXPENSE_CATEGORIES,
  EXPENSE_PAYMENT_METHODS,
} from '@/constants/expenseCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useTransactions } from '@/context/TransactionContext';
import {
  calculateMonthlyExpenses,
  calculateTotalExpenses,
  filterExpenses,
  getExpenseCategoryBreakdown,
} from '@/services/expenseService';
import { ExpenseDateFilter } from '@/types/expense';
import { ExpenseCategory, PaymentMethod } from '@/types/transaction';

const DATE_FILTERS: { key: ExpenseDateFilter; label: string }[] = [
  { key: 'all', label: 'All Time' },
  { key: 'this_month', label: 'This Month' },
  { key: 'last_30_days', label: 'Last 30 Days' },
  { key: 'this_year', label: 'This Year' },
];

export default function ExpenseOverviewScreen() {
  const router = useRouter();
  const { expenses, isLoading } = useTransactions();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    ExpenseCategory | 'All'
  >('All');
  const [dateFilter, setDateFilter] = useState<ExpenseDateFilter>('all');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | 'All'>(
    'All'
  );

  const totalExpenses = useMemo(
    () => calculateTotalExpenses(expenses),
    [expenses]
  );
  const monthlyExpenses = useMemo(
    () => calculateMonthlyExpenses(expenses),
    [expenses]
  );
  const breakdown = useMemo(
    () => getExpenseCategoryBreakdown(expenses),
    [expenses]
  );

  const filteredExpenses = useMemo(
    () =>
      filterExpenses(expenses, {
        searchQuery,
        category: selectedCategory,
        dateFilter,
        paymentMethod: selectedMethod,
      }),
    [expenses, searchQuery, selectedCategory, dateFilter, selectedMethod]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'All' ||
    dateFilter !== 'all' ||
    selectedMethod !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setDateFilter('all');
    setSelectedMethod('All');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={SpendlyColors.secondary} />
          <Text style={styles.loadingText}>Loading expense records...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <View style={styles.inner}>
            <View style={styles.headerRow}>
              <View style={styles.headerLeft}>
                <Pressable
                  onPress={() => router.back()}
                  accessibilityRole="button"
                  accessibilityLabel="Go back"
                  style={({ pressed }) => [
                    styles.backButton,
                    SpendlyShadows.card,
                    pressed && styles.pressed,
                  ]}>
                  <Ionicons
                    name="chevron-back"
                    size={20}
                    color={SpendlyColors.text}
                  />
                </Pressable>
                <View>
                  <Text style={styles.title}>Expenses</Text>
                  <Text style={styles.subtitle}>Track your spending</Text>
                </View>
              </View>
              <Pressable
                onPress={() => router.push('/expense/add')}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.addButton,
                  SpendlyShadows.card,
                  pressed && styles.pressed,
                ]}>
                <Ionicons name="add" size={20} color={SpendlyColors.white} />
                <Text style={styles.addButtonText}>Add Expense</Text>
              </Pressable>
            </View>

            <ExpenseSummaryCard
              totalExpenses={totalExpenses}
              monthlyExpenses={monthlyExpenses}
              totalCount={expenses.length}
              breakdown={breakdown}
            />

            <View style={styles.filterSection}>
              <View style={[styles.searchBox, SpendlyShadows.card]}>
                <Ionicons
                  name="search-outline"
                  size={18}
                  color={SpendlyColors.textMuted}
                />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search expenses by title..."
                  placeholderTextColor={SpendlyColors.textMuted}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 ? (
                  <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                    <Ionicons
                      name="close-circle"
                      size={18}
                      color={SpendlyColors.textMuted}
                    />
                  </Pressable>
                ) : null}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}>
                <Pressable
                  onPress={() => setSelectedCategory('All')}
                  style={[
                    styles.filterChip,
                    selectedCategory === 'All' && styles.filterChipActive,
                  ]}>
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedCategory === 'All' && styles.filterChipTextActive,
                    ]}>
                    All Categories
                  </Text>
                </Pressable>
                {EXPENSE_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.value;
                  return (
                    <Pressable
                      key={cat.value}
                      onPress={() => setSelectedCategory(cat.value)}
                      style={[
                        styles.filterChip,
                        active && styles.filterChipActive,
                      ]}>
                      <Text
                        style={[
                          styles.filterChipText,
                          active && styles.filterChipTextActive,
                        ]}>
                        {cat.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}>
                {DATE_FILTERS.map((df) => {
                  const active = dateFilter === df.key;
                  return (
                    <Pressable
                      key={df.key}
                      onPress={() => setDateFilter(df.key)}
                      style={[
                        styles.dateChip,
                        active && styles.dateChipActive,
                      ]}>
                      <Text
                        style={[
                          styles.dateChipText,
                          active && styles.dateChipTextActive,
                        ]}>
                        {df.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}>
                <Pressable
                  onPress={() => setSelectedMethod('All')}
                  style={[
                    styles.methodChip,
                    selectedMethod === 'All' && styles.methodChipActive,
                  ]}>
                  <Text
                    style={[
                      styles.methodChipText,
                      selectedMethod === 'All' && styles.methodChipTextActive,
                    ]}>
                    All Methods
                  </Text>
                </Pressable>
                {EXPENSE_PAYMENT_METHODS.map((method) => {
                  const active = selectedMethod === method.value;
                  return (
                    <Pressable
                      key={method.value}
                      onPress={() => setSelectedMethod(method.value)}
                      style={[
                        styles.methodChip,
                        active && styles.methodChipActive,
                      ]}>
                      <Text
                        style={[
                          styles.methodChipText,
                          active && styles.methodChipTextActive,
                        ]}>
                        {method.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.listSection}>
              <View style={styles.listHeader}>
                <Text style={styles.listTitle}>
                  Expense Records ({filteredExpenses.length})
                </Text>
                {hasActiveFilters ? (
                  <Pressable onPress={clearFilters} hitSlop={8}>
                    <Text style={styles.resetText}>Reset</Text>
                  </Pressable>
                ) : null}
              </View>

              <ExpenseList
                expenses={filteredExpenses}
                onPressItem={(item) => router.push(`/expense/${item.id}`)}
                hasActiveFilters={hasActiveFilters}
                onClearFilters={clearFilters}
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
    gap: SpendlySpacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: SpendlyRadius.md,
    backgroundColor: SpendlyColors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 24,
    color: SpendlyColors.text,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    color: SpendlyColors.textSecondary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: SpendlyColors.secondary,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: SpendlyRadius.md,
  },
  addButtonText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.white,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  filterSection: {
    gap: SpendlySpacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.md,
    paddingHorizontal: SpendlySpacing.md,
    minHeight: 48,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  searchInput: {
    flex: 1,
    fontFamily: SpendlyFonts.regular,
    fontSize: 14.5,
    color: SpendlyColors.text,
    paddingVertical: SpendlySpacing.sm,
  },
  chipsRow: {
    gap: SpendlySpacing.sm,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: SpendlyRadius.full,
    backgroundColor: SpendlyColors.card,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  filterChipActive: {
    backgroundColor: SpendlyColors.primary,
    borderColor: SpendlyColors.primary,
  },
  filterChipText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
  },
  filterChipTextActive: {
    color: SpendlyColors.white,
    fontFamily: SpendlyFonts.semiBold,
  },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: SpendlyRadius.sm,
    backgroundColor: SpendlyColors.card,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  dateChipActive: {
    backgroundColor: SpendlyColors.secondarySoft,
    borderColor: SpendlyColors.secondary,
  },
  dateChipText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  dateChipTextActive: {
    color: SpendlyColors.secondary,
    fontFamily: SpendlyFonts.semiBold,
  },
  methodChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: SpendlyRadius.sm,
    backgroundColor: SpendlyColors.card,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  methodChipActive: {
    backgroundColor: SpendlyColors.primarySoft,
    borderColor: SpendlyColors.primary,
  },
  methodChipText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 11.5,
    color: SpendlyColors.textSecondary,
  },
  methodChipTextActive: {
    color: SpendlyColors.primary,
    fontFamily: SpendlyFonts.semiBold,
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

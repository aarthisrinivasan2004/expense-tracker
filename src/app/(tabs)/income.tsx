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

import { IncomeList } from '@/components/income/IncomeList';
import { IncomeSummaryCard } from '@/components/income/IncomeSummaryCard';
import { INCOME_CATEGORIES } from '@/constants/incomeCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useTransactions } from '@/context/TransactionContext';
import {
  calculateMonthlyIncome,
  calculateTotalIncome,
  filterIncomes,
  getIncomeCategoryBreakdown,
} from '@/services/incomeService';
import { IncomeDateFilter } from '@/types/income';
import { IncomeCategory } from '@/types/transaction';

const DATE_FILTERS: { key: IncomeDateFilter; label: string }[] = [
  { key: 'all', label: 'All Time' },
  { key: 'this_month', label: 'This Month' },
  { key: 'last_30_days', label: 'Last 30 Days' },
  { key: 'this_year', label: 'This Year' },
];

export default function IncomeOverviewScreen() {
  const router = useRouter();
  const { incomes, isLoading } = useTransactions();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    IncomeCategory | 'All'
  >('All');
  const [dateFilter, setDateFilter] = useState<IncomeDateFilter>('all');

  const totalIncome = useMemo(() => calculateTotalIncome(incomes), [incomes]);
  const monthlyIncome = useMemo(
    () => calculateMonthlyIncome(incomes),
    [incomes]
  );
  const breakdown = useMemo(
    () => getIncomeCategoryBreakdown(incomes),
    [incomes]
  );

  const filteredIncomes = useMemo(
    () =>
      filterIncomes(incomes, {
        searchQuery,
        category: selectedCategory,
        dateFilter,
      }),
    [incomes, searchQuery, selectedCategory, dateFilter]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'All' ||
    dateFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setDateFilter('all');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={SpendlyColors.income} />
          <Text style={styles.loadingText}>Loading income records...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <View style={styles.inner}>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.title}>Income</Text>
                <Text style={styles.subtitle}>Manage your earnings</Text>
              </View>
              <Pressable
                onPress={() => router.push('/income/add')}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.addButton,
                  SpendlyShadows.card,
                  pressed && styles.pressed,
                ]}>
                <Ionicons name="add" size={20} color={SpendlyColors.white} />
                <Text style={styles.addButtonText}>Add Income</Text>
              </Pressable>
            </View>

            <IncomeSummaryCard
              totalIncome={totalIncome}
              monthlyIncome={monthlyIncome}
              totalCount={incomes.length}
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
                  placeholder="Search income by title..."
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
                {INCOME_CATEGORIES.map((cat) => {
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
            </View>

            <View style={styles.listSection}>
              <View style={styles.listHeader}>
                <Text style={styles.listTitle}>
                  Income Records ({filteredIncomes.length})
                </Text>
                {hasActiveFilters ? (
                  <Pressable onPress={clearFilters} hitSlop={8}>
                    <Text style={styles.resetText}>Reset</Text>
                  </Pressable>
                ) : null}
              </View>

              <IncomeList
                incomes={filteredIncomes}
                onPressItem={(item) => router.push(`/income/${item.id}`)}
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SpendlyColors.income,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: SpendlyRadius.md,
  },
  addButtonText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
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
    backgroundColor: SpendlyColors.incomeSoft,
    borderColor: SpendlyColors.income,
  },
  dateChipText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  dateChipTextActive: {
    color: SpendlyColors.income,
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

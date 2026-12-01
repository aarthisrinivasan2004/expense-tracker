import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { EXPENSE_CATEGORIES, EXPENSE_PAYMENT_METHODS } from '@/constants/expenseCategories';
import { INCOME_CATEGORIES } from '@/constants/incomeCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import {
  PaymentMethod,
  TransactionDateFilter,
  TransactionFilterState,
  TransactionSortBy,
  TransactionTypeFilter,
} from '@/types/transaction';

interface TransactionFiltersProps {
  filters: TransactionFilterState;
  onChange: (next: TransactionFilterState) => void;
  onClearAll: () => void;
  hasActiveFilters: boolean;
}

const TYPE_OPTIONS: { key: TransactionTypeFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'income', label: 'Income' },
  { key: 'expense', label: 'Expenses' },
];

const SORT_OPTIONS: { key: TransactionSortBy; label: string }[] = [
  { key: 'newest', label: 'Newest' },
  { key: 'oldest', label: 'Oldest' },
  { key: 'highest', label: 'Highest ₹' },
  { key: 'lowest', label: 'Lowest ₹' },
];

const DATE_OPTIONS: { key: TransactionDateFilter; label: string }[] = [
  { key: 'all', label: 'All Time' },
  { key: 'today', label: 'Today' },
  { key: 'this_week', label: 'This Week' },
  { key: 'this_month', label: 'This Month' },
  { key: 'this_year', label: 'This Year' },
  { key: 'custom', label: 'Custom Range' },
];

export function TransactionFilters({
  filters,
  onChange,
  onClearAll,
  hasActiveFilters,
}: TransactionFiltersProps) {
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const categoryOptions = useMemo(() => {
    const names = new Set<string>();
    if (filters.type !== 'expense') {
      INCOME_CATEGORIES.forEach((c) => names.add(c.value));
    }
    if (filters.type !== 'income') {
      EXPENSE_CATEGORIES.forEach((c) => names.add(c.value));
    }
    return ['All', ...Array.from(names)];
  }, [filters.type]);

  const update = (patch: Partial<TransactionFilterState>) => {
    onChange({ ...filters, ...patch });
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={[styles.searchBox, SpendlyShadows.card]}>
        <Ionicons
          name="search-outline"
          size={18}
          color={SpendlyColors.textMuted}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by title or notes..."
          placeholderTextColor={SpendlyColors.textMuted}
          value={filters.searchQuery}
          onChangeText={(text) => update({ searchQuery: text })}
        />
        {filters.searchQuery.length > 0 ? (
          <Pressable onPress={() => update({ searchQuery: '' })} hitSlop={8}>
            <Ionicons
              name="close-circle"
              size={18}
              color={SpendlyColors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>

      {/* Type Segmented Bar */}
      <View style={styles.typeRow}>
        {TYPE_OPTIONS.map((opt) => {
          const active = filters.type === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => update({ type: opt.key, category: 'All' })}
              style={[styles.typePill, active && styles.typePillActive]}>
              <Text
                style={[styles.typeText, active && styles.typeTextActive]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Sort & More Filters Toggle Row */}
      <View style={styles.controlsRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortScroll}>
          {SORT_OPTIONS.map((opt) => {
            const active = filters.sortBy === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => update({ sortBy: opt.key })}
                style={[styles.sortChip, active && styles.sortChipActive]}>
                <Text
                  style={[styles.sortText, active && styles.sortTextActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Pressable
          onPress={() => setShowMoreFilters((prev) => !prev)}
          style={[
            styles.filterToggleBtn,
            showMoreFilters && styles.filterToggleBtnActive,
          ]}>
          <Ionicons
            name="options-outline"
            size={16}
            color={
              showMoreFilters ? SpendlyColors.white : SpendlyColors.primary
            }
          />
          <Text
            style={[
              styles.filterToggleText,
              showMoreFilters && styles.filterToggleTextActive,
            ]}>
            Filters
          </Text>
        </Pressable>
      </View>

      {/* Expandable Date / Category / Payment Method Filters */}
      {showMoreFilters ? (
        <View style={[styles.drawer, SpendlyShadows.card]}>
          <View style={styles.drawerSection}>
            <Text style={styles.drawerLabel}>Date Range</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}>
              {DATE_OPTIONS.map((opt) => {
                const active = filters.dateFilter === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => update({ dateFilter: opt.key })}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text
                      style={[
                        styles.chipText,
                        active && styles.chipTextActive,
                      ]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {filters.dateFilter === 'custom' ? (
              <View style={styles.customDateRow}>
                <View style={styles.customDateField}>
                  <Text style={styles.customDateLabel}>From</Text>
                  <TextInput
                    style={styles.customDateInput}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={SpendlyColors.textMuted}
                    value={filters.startDate}
                    onChangeText={(text) => update({ startDate: text })}
                  />
                </View>
                <View style={styles.customDateField}>
                  <Text style={styles.customDateLabel}>To</Text>
                  <TextInput
                    style={styles.customDateInput}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={SpendlyColors.textMuted}
                    value={filters.endDate}
                    onChangeText={(text) => update({ endDate: text })}
                  />
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.drawerSection}>
            <Text style={styles.drawerLabel}>Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}>
              {categoryOptions.map((cat) => {
                const active = filters.category === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => update({ category: cat })}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text
                      style={[
                        styles.chipText,
                        active && styles.chipTextActive,
                      ]}>
                      {cat === 'All' ? 'All Categories' : cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.drawerSection}>
            <Text style={styles.drawerLabel}>Payment Method</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}>
              <Pressable
                onPress={() => update({ paymentMethod: 'All' })}
                style={[
                  styles.chip,
                  filters.paymentMethod === 'All' && styles.chipActive,
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    filters.paymentMethod === 'All' && styles.chipTextActive,
                  ]}>
                  All Methods
                </Text>
              </Pressable>
              {EXPENSE_PAYMENT_METHODS.map((pm) => {
                const active = filters.paymentMethod === pm.value;
                return (
                  <Pressable
                    key={pm.value}
                    onPress={() =>
                      update({ paymentMethod: pm.value as PaymentMethod })
                    }
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text
                      style={[
                        styles.chipText,
                        active && styles.chipTextActive,
                      ]}>
                      {pm.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {hasActiveFilters ? (
            <Pressable onPress={onClearAll} style={styles.clearAllBtn}>
              <Ionicons
                name="refresh-outline"
                size={15}
                color={SpendlyColors.primary}
              />
              <Text style={styles.clearAllText}>Clear All Filters</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  typeRow: {
    flexDirection: 'row',
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.md,
    padding: 4,
    gap: 4,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  typePill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: SpendlyRadius.sm,
    alignItems: 'center',
  },
  typePillActive: {
    backgroundColor: SpendlyColors.primary,
  },
  typeText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.textSecondary,
  },
  typeTextActive: {
    color: SpendlyColors.white,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  sortScroll: {
    gap: 6,
    paddingVertical: 2,
  },
  sortChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: SpendlyRadius.full,
    backgroundColor: SpendlyColors.card,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  sortChipActive: {
    backgroundColor: SpendlyColors.primarySoft,
    borderColor: SpendlyColors.primary,
  },
  sortText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  sortTextActive: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.primary,
  },
  filterToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: SpendlyRadius.full,
    backgroundColor: SpendlyColors.primarySoft,
  },
  filterToggleBtnActive: {
    backgroundColor: SpendlyColors.primary,
  },
  filterToggleText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
    color: SpendlyColors.primary,
  },
  filterToggleTextActive: {
    color: SpendlyColors.white,
  },
  drawer: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.lg,
    padding: SpendlySpacing.lg,
    gap: SpendlySpacing.md,
  },
  drawerSection: {
    gap: 6,
  },
  drawerLabel: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  chipsRow: {
    gap: 6,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: SpendlyRadius.sm,
    backgroundColor: SpendlyColors.background,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  chipActive: {
    backgroundColor: SpendlyColors.primary,
    borderColor: SpendlyColors.primary,
  },
  chipText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  chipTextActive: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.white,
  },
  customDateRow: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
    marginTop: 4,
  },
  customDateField: {
    flex: 1,
    gap: 4,
  },
  customDateLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 11,
    color: SpendlyColors.textSecondary,
  },
  customDateInput: {
    backgroundColor: SpendlyColors.background,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
    borderRadius: SpendlyRadius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    color: SpendlyColors.text,
  },
  clearAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: SpendlyRadius.sm,
    backgroundColor: SpendlyColors.primarySoft,
  },
  clearAllText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12.5,
    color: SpendlyColors.primary,
  },
});

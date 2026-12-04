import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getExpenseCategoryMeta } from '@/constants/expenseCategories';
import { getIncomeCategoryMeta } from '@/constants/incomeCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR, formatShortDate } from '@/services/transactionService';
import { Transaction } from '@/types/transaction';

interface TransactionListProps {
  transactions: Transaction[];
  onPressItem: (transaction: Transaction) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function TransactionList({
  transactions,
  onPressItem,
  hasActiveFilters,
  onClearFilters,
}: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <View style={[styles.emptyCard, SpendlyShadows.card]}>
        <View style={styles.emptyIcon}>
          <Ionicons
            name="swap-vertical-outline"
            size={28}
            color={SpendlyColors.primary}
          />
        </View>
        <Text style={styles.emptyTitle}>
          {hasActiveFilters
            ? 'No matching transactions'
            : 'No transactions yet'}
        </Text>
        <Text style={styles.emptySubtitle}>
          {hasActiveFilters
            ? 'Try adjusting your search or filter selections.'
            : 'Add income or expenses to see your complete transaction history here.'}
        </Text>
        {hasActiveFilters ? (
          <Pressable onPress={onClearFilters} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>Clear Filters</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <View style={[styles.listCard, SpendlyShadows.card]}>
      {transactions.map((item, idx) => {
        const isIncome = item.type === 'income';
        const meta = isIncome
          ? getIncomeCategoryMeta(item.category)
          : getExpenseCategoryMeta(item.category);
        const isLast = idx === transactions.length - 1;

        return (
          <Pressable
            key={item.id}
            onPress={() => onPressItem(item)}
            style={({ pressed }) => [
              styles.row,
              !isLast && styles.rowBorder,
              pressed && styles.pressed,
            ]}>
            <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
              <Ionicons name={meta.icon} size={20} color={meta.color} />
            </View>

            <View style={styles.details}>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              <View style={styles.metaRow}>
                <Text style={styles.metaText}>{meta.label}</Text>
                <View style={styles.dot} />
                <Text style={styles.metaText}>
                  {item.paymentMethod ?? 'UPI'}
                </Text>
                <View style={styles.dot} />
                <Text style={styles.metaText}>{formatShortDate(item.date)}</Text>
              </View>
            </View>

            <View style={styles.rightCol}>
              <Text
                style={[
                  styles.amount,
                  {
                    color: isIncome
                      ? SpendlyColors.income
                      : SpendlyColors.secondary,
                  },
                ]}>
                {isIncome
                  ? `+${formatINR(item.amount)}`
                  : `-${formatINR(item.amount)}`}
              </Text>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: isIncome
                      ? SpendlyColors.incomeSoft
                      : SpendlyColors.secondarySoft,
                  },
                ]}>
                <Text
                  style={[
                    styles.badgeText,
                    {
                      color: isIncome
                        ? SpendlyColors.income
                        : SpendlyColors.secondary,
                    },
                  ]}>
                  {isIncome ? 'Income' : 'Expense'}
                </Text>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  listCard: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    paddingHorizontal: SpendlySpacing.lg,
    paddingVertical: SpendlySpacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SpendlySpacing.md,
    gap: SpendlySpacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: SpendlyColors.background,
  },
  pressed: {
    opacity: 0.72,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14.5,
    color: SpendlyColors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },
  metaText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: SpendlyColors.textMuted,
  },
  rightCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  amount: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 14.5,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: SpendlyRadius.full,
  },
  badgeText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 10,
  },
  emptyCard: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xxl,
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: SpendlyColors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
    color: SpendlyColors.text,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
  },
  clearBtn: {
    marginTop: SpendlySpacing.sm,
    backgroundColor: SpendlyColors.primarySoft,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: SpendlyRadius.full,
  },
  clearBtnText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.primary,
  },
});

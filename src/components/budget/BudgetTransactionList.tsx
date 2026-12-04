import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getBudgetCategoryMeta } from '@/constants/budgetCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR, formatShortDate } from '@/services/transactionService';
import { Transaction } from '@/types/transaction';

interface BudgetTransactionListProps {
  transactions: Transaction[];
  onPressTransaction: (txn: Transaction) => void;
}

export function BudgetTransactionList({
  transactions,
  onPressTransaction,
}: BudgetTransactionListProps) {
  return (
    <View style={[styles.card, SpendlyShadows.card]}>
      <Text style={styles.sectionTitle}>
        Related Expenses ({transactions.length})
      </Text>

      {transactions.length === 0 ? (
        <View style={styles.emptyBox}>
          <Ionicons
            name="receipt-outline"
            size={24}
            color={SpendlyColors.textMuted}
          />
          <Text style={styles.emptyText}>
            No expenses recorded in this budget period yet.
          </Text>
        </View>
      ) : (
        transactions.map((txn, idx) => {
          const meta = getBudgetCategoryMeta(txn.category);
          const isLast = idx === transactions.length - 1;

          return (
            <Pressable
              key={txn.id}
              onPress={() => onPressTransaction(txn)}
              style={({ pressed }) => [
                styles.row,
                !isLast && styles.rowBorder,
                pressed && styles.pressed,
              ]}>
              <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
                <Ionicons name={meta.icon} size={18} color={meta.color} />
              </View>
              <View style={styles.details}>
                <Text style={styles.title} numberOfLines={1}>
                  {txn.title}
                </Text>
                <Text style={styles.meta}>
                  {meta.label} • {formatShortDate(txn.date)}
                </Text>
              </View>
              <Text style={styles.amount}>-{formatINR(txn.amount)}</Text>
            </Pressable>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.sm,
  },
  sectionTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
    color: SpendlyColors.text,
    marginBottom: 4,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: SpendlySpacing.xl,
    gap: SpendlySpacing.sm,
  },
  emptyText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13.5,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SpendlySpacing.sm,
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
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14,
    color: SpendlyColors.text,
  },
  meta: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  amount: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 14,
    color: SpendlyColors.secondary,
  },
});

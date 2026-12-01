import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { getExpenseCategoryMeta } from '@/constants/expenseCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR } from '@/services/transactionService';
import { ExpenseRecord } from '@/types/expense';

interface ExpenseDetailsCardProps {
  expense: ExpenseRecord;
  onEdit: () => void;
  onDelete: () => void;
}

function formatFullDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function ExpenseDetailsCard({
  expense,
  onEdit,
  onDelete,
}: ExpenseDetailsCardProps) {
  const cat = getExpenseCategoryMeta(expense.category);

  return (
    <View style={styles.container}>
      <View style={[styles.card, SpendlyShadows.card]}>
        <View style={[styles.iconCircle, { backgroundColor: cat.bg }]}>
          <Ionicons name={cat.icon} size={30} color={cat.color} />
        </View>

        <View style={[styles.catBadge, { backgroundColor: cat.bg }]}>
          <Text style={[styles.catBadgeText, { color: cat.color }]}>
            {expense.category}
          </Text>
        </View>

        <Text style={styles.title}>{expense.title}</Text>
        <Text style={styles.amount}>-{formatINR(expense.amount)}</Text>

        <View style={styles.divider} />

        <View style={styles.rows}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date</Text>
            <Text style={styles.detailValue}>{formatFullDate(expense.date)}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment Method</Text>
            <Text style={styles.detailValue}>{expense.paymentMethod}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Created On</Text>
            <Text style={styles.detailValue}>
              {formatFullDate(expense.createdAt)}
            </Text>
          </View>

          <View style={styles.notesBlock}>
            <Text style={styles.detailLabel}>Description / Notes</Text>
            <Text style={styles.notesValue}>
              {expense.description?.trim()
                ? expense.description
                : 'No notes added for this expense.'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <PrimaryButton title="Edit Expense" onPress={onEdit} />
        <Pressable
          onPress={onDelete}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.deleteButton,
            pressed && styles.deletePressed,
          ]}>
          <Ionicons name="trash-outline" size={18} color={SpendlyColors.error} />
          <Text style={styles.deleteText}>Delete Expense</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SpendlySpacing.xl,
  },
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    alignItems: 'center',
  },
  iconCircle: {
    width: 66,
    height: 66,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpendlySpacing.md,
  },
  catBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: SpendlyRadius.full,
    marginBottom: SpendlySpacing.sm,
  },
  catBadgeText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 21,
    color: SpendlyColors.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  amount: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 32,
    color: SpendlyColors.secondary,
    letterSpacing: -0.6,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: SpendlyColors.background,
    marginVertical: SpendlySpacing.xl,
  },
  rows: {
    width: '100%',
    gap: SpendlySpacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  detailLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13.5,
    color: SpendlyColors.textSecondary,
  },
  detailValue: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14,
    color: SpendlyColors.text,
    textAlign: 'right',
  },
  notesBlock: {
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
    gap: 4,
    marginTop: SpendlySpacing.xs,
  },
  notesValue: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: SpendlyColors.text,
  },
  actions: {
    gap: SpendlySpacing.md,
  },
  deleteButton: {
    minHeight: 52,
    borderRadius: SpendlyRadius.md,
    backgroundColor: SpendlyColors.errorSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpendlySpacing.sm,
  },
  deletePressed: {
    opacity: 0.78,
  },
  deleteText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 15,
    color: SpendlyColors.error,
  },
});

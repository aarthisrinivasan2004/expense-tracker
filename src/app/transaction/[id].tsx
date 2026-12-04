import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import { getExpenseCategoryMeta } from '@/constants/expenseCategories';
import { getIncomeCategoryMeta } from '@/constants/incomeCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useTransactions } from '@/context/TransactionContext';
import { formatINR } from '@/services/transactionService';

function formatDateTime(isoDate: string): string {
  return new Date(isoDate).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function TransactionDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTransactionById, deleteTransaction } = useTransactions();

  const transaction = typeof id === 'string' ? getTransactionById(id) : undefined;

  const handleDelete = () => {
    if (!transaction) return;
    Alert.alert(
      'Delete Transaction',
      `Are you sure you want to delete "${transaction.title}"? This will immediately update your Dashboard and summary totals.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteTransaction(transaction.id);
            router.back();
          },
        },
      ]
    );
  };

  if (!transaction) {
    return (
      <AuthScreenWrapper onBack={() => router.back()}>
        <View style={[styles.notFoundCard, SpendlyShadows.card]}>
          <Ionicons
            name="alert-circle-outline"
            size={36}
            color={SpendlyColors.textMuted}
          />
          <Text style={styles.notFoundTitle}>Transaction not found</Text>
          <Text style={styles.notFoundText}>
            This transaction may have been deleted.
          </Text>
          <SecondaryButton
            title="Go Back"
            onPress={() => router.back()}
            style={styles.backBtn}
          />
        </View>
      </AuthScreenWrapper>
    );
  }

  const isIncome = transaction.type === 'income';
  const meta = isIncome
    ? getIncomeCategoryMeta(transaction.category)
    : getExpenseCategoryMeta(transaction.category);

  const handleEdit = () => {
    if (isIncome) {
      router.push(`/income/edit/${transaction.id}`);
    } else {
      router.push(`/expense/edit/${transaction.id}`);
    }
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Transaction Details</Text>
      </View>

      <View style={styles.container}>
        <View style={[styles.card, SpendlyShadows.card]}>
          <View style={[styles.iconCircle, { backgroundColor: meta.bg }]}>
            <Ionicons name={meta.icon} size={30} color={meta.color} />
          </View>

          <View style={styles.badgesRow}>
            <View
              style={[
                styles.typeBadge,
                {
                  backgroundColor: isIncome
                    ? SpendlyColors.incomeSoft
                    : SpendlyColors.secondarySoft,
                },
              ]}>
              <Text
                style={[
                  styles.typeBadgeText,
                  {
                    color: isIncome
                      ? SpendlyColors.income
                      : SpendlyColors.secondary,
                  },
                ]}>
                {isIncome ? 'Income' : 'Expense'}
              </Text>
            </View>
            <View style={[styles.typeBadge, { backgroundColor: meta.bg }]}>
              <Text style={[styles.typeBadgeText, { color: meta.color }]}>
                {meta.label}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>{transaction.title}</Text>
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
              ? `+${formatINR(transaction.amount)}`
              : `-${formatINR(transaction.amount)}`}
          </Text>

          <View style={styles.divider} />

          <View style={styles.rows}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date & Time</Text>
              <Text style={styles.detailValue}>
                {formatDateTime(transaction.date)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment Method</Text>
              <Text style={styles.detailValue}>
                {transaction.paymentMethod ?? 'UPI'}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Created On</Text>
              <Text style={styles.detailValue}>
                {formatDateTime(transaction.createdAt ?? transaction.date)}
              </Text>
            </View>

            <View style={styles.notesBlock}>
              <Text style={styles.detailLabel}>Description / Notes</Text>
              <Text style={styles.notesValue}>
                {transaction.note?.trim()
                  ? transaction.note
                  : 'No notes added for this transaction.'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <PrimaryButton title="Edit Transaction" onPress={handleEdit} />
          <Pressable
            onPress={handleDelete}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.deletePressed,
            ]}>
            <Ionicons
              name="trash-outline"
              size={18}
              color={SpendlyColors.error}
            />
            <Text style={styles.deleteText}>Delete Transaction</Text>
          </Pressable>
        </View>
      </View>
    </AuthScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: SpendlySpacing.xl,
  },
  pageTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 26,
    color: SpendlyColors.text,
    letterSpacing: -0.4,
  },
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
  badgesRow: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
    marginBottom: SpendlySpacing.sm,
  },
  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: SpendlyRadius.full,
  },
  typeBadgeText: {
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
    fontSize: 13.5,
    color: SpendlyColors.text,
    textAlign: 'right',
    flex: 1,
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
  notFoundCard: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xxl,
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  notFoundTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 18,
    color: SpendlyColors.text,
  },
  notFoundText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 14,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
  },
  backBtn: {
    width: '100%',
    marginTop: SpendlySpacing.sm,
  },
});

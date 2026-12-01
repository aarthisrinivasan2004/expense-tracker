import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import {
  BudgetProgressBar,
  getBudgetBarColor,
} from '@/components/budget/BudgetProgressBar';
import { BudgetTransactionList } from '@/components/budget/BudgetTransactionList';
import { getBudgetCategoryMeta } from '@/constants/budgetCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useBudgets } from '@/context/BudgetContext';
import { formatINR } from '@/services/transactionService';

function formatFullDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function BudgetDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getBudgetProgressById, deleteBudget } = useBudgets();

  const progress = typeof id === 'string' ? getBudgetProgressById(id) : undefined;

  const handleDelete = () => {
    if (!progress) return;
    Alert.alert(
      'Delete Budget',
      `Are you sure you want to delete "${progress.budget.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteBudget(progress.budget.id);
            router.back();
          },
        },
      ]
    );
  };

  if (!progress) {
    return (
      <AuthScreenWrapper onBack={() => router.back()}>
        <View style={[styles.notFoundCard, SpendlyShadows.card]}>
          <Ionicons
            name="alert-circle-outline"
            size={36}
            color={SpendlyColors.textMuted}
          />
          <Text style={styles.notFoundTitle}>Budget not found</Text>
          <SecondaryButton
            title="Go Back"
            onPress={() => router.back()}
            style={styles.backBtn}
          />
        </View>
      </AuthScreenWrapper>
    );
  }

  const { budget, spent, remaining, usagePercent, eligibleTransactions } =
    progress;
  const catMeta = budget.categoryId
    ? getBudgetCategoryMeta(budget.categoryId)
    : null;
  const barColor = getBudgetBarColor(usagePercent);
  const isExceeded = remaining < 0;

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Budget Details</Text>
      </View>

      <View style={styles.content}>
        <View style={[styles.card, SpendlyShadows.card]}>
          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor: catMeta
                  ? catMeta.bg
                  : SpendlyColors.primarySoft,
              },
            ]}>
            <Ionicons
              name={catMeta ? catMeta.icon : 'wallet-outline'}
              size={28}
              color={catMeta ? catMeta.color : SpendlyColors.primary}
            />
          </View>

          <Text style={styles.budgetName}>{budget.name}</Text>
          <Text style={styles.periodText}>
            {formatFullDate(budget.startDate)} – {formatFullDate(budget.endDate)}
          </Text>

          <View style={styles.progressWrap}>
            <View style={styles.progressLabels}>
              <Text style={styles.usageText}>Usage: {usagePercent}%</Text>
              <Text style={[styles.statusText, { color: barColor }]}>
                {isExceeded ? 'Exceeded' : 'On Track'}
              </Text>
            </View>
            <BudgetProgressBar usagePercent={usagePercent} height={10} />
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Limit</Text>
              <Text style={styles.statVal}>{formatINR(budget.amount)}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Spent</Text>
              <Text style={[styles.statVal, { color: SpendlyColors.secondary }]}>
                {formatINR(spent)}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>
                {isExceeded ? 'Over By' : 'Remaining'}
              </Text>
              <Text
                style={[
                  styles.statVal,
                  {
                    color: isExceeded
                      ? SpendlyColors.error
                      : SpendlyColors.income,
                  },
                ]}>
                {formatINR(Math.abs(remaining))}
              </Text>
            </View>
          </View>
        </View>

        <BudgetTransactionList
          transactions={eligibleTransactions}
          onPressTransaction={(txn) => router.push(`/transaction/${txn.id}`)}
        />

        <View style={styles.actions}>
          <PrimaryButton
            title="Edit Budget"
            onPress={() => router.push(`/budget/edit/${budget.id}`)}
          />
          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.deletePressed,
            ]}>
            <Ionicons
              name="trash-outline"
              size={18}
              color={SpendlyColors.error}
            />
            <Text style={styles.deleteText}>Delete Budget</Text>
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
  content: {
    gap: SpendlySpacing.xl,
  },
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  iconCircle: {
    width: 62,
    height: 62,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetName: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 21,
    color: SpendlyColors.text,
    textAlign: 'center',
  },
  periodText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    color: SpendlyColors.textSecondary,
    marginTop: -6,
  },
  progressWrap: {
    width: '100%',
    gap: 8,
    marginTop: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  usageText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.text,
  },
  statusText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 13,
  },
  statsGrid: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
    gap: SpendlySpacing.sm,
    marginTop: 4,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  statLabel: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
    color: SpendlyColors.textSecondary,
  },
  statVal: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 14,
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
  backBtn: {
    width: '100%',
  },
});

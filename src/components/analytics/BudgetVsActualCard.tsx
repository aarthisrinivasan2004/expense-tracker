import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  BudgetProgressBar,
  getBudgetBarColor,
} from '@/components/budget/BudgetProgressBar';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR } from '@/services/transactionService';
import { BudgetComparisonSummary } from '@/types/analytics';

interface BudgetVsActualCardProps {
  comparison: BudgetComparisonSummary;
}

export function BudgetVsActualCard({ comparison }: BudgetVsActualCardProps) {
  const { overall, categoryBudgets, exceededCategories } = comparison;

  return (
    <View style={[styles.card, SpendlyShadows.card]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Budget vs Actual</Text>
        <View style={styles.utilBadge}>
          <Text style={styles.utilText}>{overall.usagePercent}% used</Text>
        </View>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCol}>
          <Text style={styles.sumLabel}>Total Budget</Text>
          <Text style={styles.sumVal}>{formatINR(overall.totalBudget)}</Text>
        </View>
        <View style={styles.summaryCol}>
          <Text style={styles.sumLabel}>Total Spent</Text>
          <Text style={[styles.sumVal, { color: SpendlyColors.secondary }]}>
            {formatINR(overall.totalSpent)}
          </Text>
        </View>
        <View style={styles.summaryCol}>
          <Text style={styles.sumLabel}>
            {overall.remainingBudget < 0 ? 'Over' : 'Remaining'}
          </Text>
          <Text
            style={[
              styles.sumVal,
              {
                color:
                  overall.remainingBudget < 0
                    ? SpendlyColors.error
                    : SpendlyColors.income,
              },
            ]}>
            {formatINR(Math.abs(overall.remainingBudget))}
          </Text>
        </View>
      </View>

      <BudgetProgressBar usagePercent={overall.usagePercent} height={9} />

      {exceededCategories.length > 0 ? (
        <View style={styles.exceededBanner}>
          <Ionicons
            name="alert-circle"
            size={16}
            color={SpendlyColors.error}
          />
          <Text style={styles.exceededText}>
            Exceeded:{' '}
            {exceededCategories
              .map((c) => c.budget.categoryId ?? c.budget.name)
              .join(', ')}
          </Text>
        </View>
      ) : null}

      {categoryBudgets.length > 0 ? (
        <View style={styles.catList}>
          {categoryBudgets.map((item) => {
            const color = getBudgetBarColor(item.usagePercent);
            return (
              <View key={item.budget.id} style={styles.catRow}>
                <View style={styles.catHeader}>
                  <Text style={styles.catName}>
                    {item.budget.categoryId ?? item.budget.name}
                  </Text>
                  <Text style={[styles.catStat, { color }]}>
                    {formatINR(item.spent)} / {formatINR(item.budget.amount)} (
                    {item.usagePercent}%)
                  </Text>
                </View>
                <BudgetProgressBar usagePercent={item.usagePercent} height={6} />
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={styles.noCatText}>
          Create category-specific budgets in the Budgets tab to compare category spending.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
  },
  utilBadge: {
    backgroundColor: SpendlyColors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SpendlyRadius.full,
  },
  utilText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 12,
    color: SpendlyColors.primary,
  },
  summaryRow: {
    flexDirection: 'row',
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
    gap: SpendlySpacing.sm,
  },
  summaryCol: {
    flex: 1,
    gap: 2,
  },
  sumLabel: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
    color: SpendlyColors.textSecondary,
  },
  sumVal: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 14,
    color: SpendlyColors.text,
  },
  exceededBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SpendlyColors.errorSoft,
    borderRadius: SpendlyRadius.sm,
    paddingHorizontal: SpendlySpacing.md,
    paddingVertical: 8,
  },
  exceededText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
    color: SpendlyColors.error,
    flex: 1,
  },
  catList: {
    gap: SpendlySpacing.md,
    marginTop: 4,
  },
  catRow: {
    gap: 5,
  },
  catHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  catName: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.text,
  },
  catStat: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
  },
  noCatText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
  },
});

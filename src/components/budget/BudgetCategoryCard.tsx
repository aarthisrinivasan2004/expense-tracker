import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  BudgetProgressBar,
  getBudgetBarColor,
} from '@/components/budget/BudgetProgressBar';
import { getBudgetCategoryMeta } from '@/constants/budgetCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR } from '@/services/transactionService';
import { CategoryBudgetView } from '@/types/budget';

interface BudgetCategoryCardProps {
  item: CategoryBudgetView;
  onPress: () => void;
}

export function BudgetCategoryCard({ item, onPress }: BudgetCategoryCardProps) {
  const meta = getBudgetCategoryMeta(item.category);
  const hasBudget = Boolean(item.budget) && item.limit > 0;
  const isExceeded = hasBudget && item.remaining < 0;
  const statusColor = getBudgetBarColor(item.usagePercent);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        SpendlyShadows.card,
        pressed && styles.pressed,
      ]}>
      <View style={styles.topRow}>
        <View style={styles.leftRow}>
          <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
            <Ionicons name={meta.icon} size={20} color={meta.color} />
          </View>
          <View style={styles.titleBlock}>
            <Text style={styles.categoryTitle}>{meta.label}</Text>
            <Text style={styles.subText}>
              {hasBudget
                ? `Limit: ${formatINR(item.limit)}`
                : `Spent this month: ${formatINR(item.spent)}`}
            </Text>
          </View>
        </View>

        {hasBudget ? (
          <View
            style={[
              styles.percentPill,
              { backgroundColor: `${statusColor}1A` },
            ]}>
            <Text style={[styles.percentText, { color: statusColor }]}>
              {item.usagePercent}%
            </Text>
          </View>
        ) : (
          <View style={styles.setLimitPill}>
            <Ionicons name="add" size={14} color={SpendlyColors.primary} />
            <Text style={styles.setLimitText}>Set Limit</Text>
          </View>
        )}
      </View>

      {hasBudget ? (
        <View style={styles.progressBlock}>
          <BudgetProgressBar usagePercent={item.usagePercent} height={7} />
          <View style={styles.statsRow}>
            <Text style={styles.statText}>
              Spent:{' '}
              <Text style={styles.statBold}>{formatINR(item.spent)}</Text>
            </Text>
            <Text
              style={[
                styles.statText,
                isExceeded ? { color: SpendlyColors.error } : null,
              ]}>
              {isExceeded ? 'Over by: ' : 'Left: '}
              <Text style={styles.statBold}>
                {formatINR(Math.abs(item.remaining))}
              </Text>
            </Text>
          </View>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.lg,
    padding: SpendlySpacing.lg,
    gap: SpendlySpacing.md,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpendlySpacing.md,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.md,
    flex: 1,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  categoryTitle: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 15,
    color: SpendlyColors.text,
  },
  subText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
  },
  percentPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: SpendlyRadius.full,
  },
  percentText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 12,
  },
  setLimitPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: SpendlyColors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: SpendlyRadius.full,
  },
  setLimitText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
    color: SpendlyColors.primary,
  },
  progressBlock: {
    gap: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
  },
  statBold: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.text,
  },
});

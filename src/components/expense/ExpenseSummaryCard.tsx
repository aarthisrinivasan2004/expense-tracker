import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { getExpenseCategoryMeta } from '@/constants/expenseCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR } from '@/services/transactionService';
import { ExpenseCategorySummary } from '@/types/expense';

interface ExpenseSummaryCardProps {
  totalExpenses: number;
  monthlyExpenses: number;
  totalCount: number;
  breakdown: ExpenseCategorySummary[];
}

export function ExpenseSummaryCard({
  totalExpenses,
  monthlyExpenses,
  totalCount,
  breakdown,
}: ExpenseSummaryCardProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.shadowWrapper, SpendlyShadows.card]}>
        <LinearGradient
          colors={[SpendlyColors.secondary, '#E8634B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}>
          <View style={styles.decorCircle} />

          <View style={styles.topRow}>
            <View>
              <Text style={styles.heroLabel}>Total Expenses</Text>
              <Text style={styles.heroValue}>{formatINR(totalExpenses)}</Text>
            </View>
            <View style={styles.countPill}>
              <Ionicons
                name="trending-down"
                size={14}
                color={SpendlyColors.white}
              />
              <Text style={styles.countText}>
                {totalCount} {totalCount === 1 ? 'entry' : 'entries'}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.monthRow}>
            <Text style={styles.monthLabel}>This Month&apos;s Expenses</Text>
            <Text style={styles.monthValue}>{formatINR(monthlyExpenses)}</Text>
          </View>
        </LinearGradient>
      </View>

      {breakdown.length > 0 ? (
        <View style={[styles.breakdownCard, SpendlyShadows.card]}>
          <Text style={styles.breakdownTitle}>Category-wise Breakdown</Text>
          <View style={styles.breakdownList}>
            {breakdown.map((item) => {
              const meta = getExpenseCategoryMeta(item.category);
              return (
                <View key={item.category} style={styles.breakdownItem}>
                  <View style={styles.breakdownHeader}>
                    <View style={styles.catLeft}>
                      <View
                        style={[styles.catIcon, { backgroundColor: meta.bg }]}>
                        <Ionicons
                          name={meta.icon}
                          size={15}
                          color={meta.color}
                        />
                      </View>
                      <Text style={styles.catName}>{meta.label}</Text>
                      <Text style={styles.catPercent}>({item.percentage}%)</Text>
                    </View>
                    <Text style={styles.catAmount}>
                      {formatINR(item.total)}
                    </Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.max(4, item.percentage)}%`,
                          backgroundColor: meta.color,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SpendlySpacing.lg,
  },
  shadowWrapper: {
    borderRadius: SpendlyRadius.xl,
  },
  heroCard: {
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    top: -36,
    right: -28,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SpendlySpacing.md,
  },
  heroLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.88)',
    marginBottom: 4,
  },
  heroValue: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 30,
    color: SpendlyColors.white,
    letterSpacing: -0.6,
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: SpendlyRadius.full,
  },
  countText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
    color: SpendlyColors.white,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    marginVertical: SpendlySpacing.lg,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  monthValue: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 18,
    color: SpendlyColors.white,
  },
  breakdownCard: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.md,
  },
  breakdownTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
    color: SpendlyColors.text,
  },
  breakdownList: {
    gap: SpendlySpacing.md,
  },
  breakdownItem: {
    gap: 6,
  },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpendlySpacing.sm,
  },
  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
    flex: 1,
  },
  catIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
    color: SpendlyColors.text,
  },
  catPercent: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  catAmount: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 13.5,
    color: SpendlyColors.text,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: SpendlyColors.background,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
});

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR } from '@/services/transactionService';
import { SpendingTrendMetrics } from '@/types/analytics';

interface SpendingTrendsCardProps {
  trends: SpendingTrendMetrics;
}

export function SpendingTrendsCard({ trends }: SpendingTrendsCardProps) {
  const isUp = trends.trendDirection === 'up';
  const isDown = trends.trendDirection === 'down';

  const badgeBg = isUp
    ? SpendlyColors.secondarySoft
    : isDown
      ? SpendlyColors.incomeSoft
      : SpendlyColors.primarySoft;

  const badgeColor = isUp
    ? SpendlyColors.secondary
    : isDown
      ? SpendlyColors.income
      : SpendlyColors.primary;

  const badgeIcon: keyof typeof Ionicons.glyphMap = isUp
    ? 'arrow-up'
    : isDown
      ? 'arrow-down'
      : 'remove';

  const badgeText = isUp
    ? `Up ${Math.abs(trends.periodChangePercent)}% vs prev`
    : isDown
      ? `Down ${Math.abs(trends.periodChangePercent)}% vs prev`
      : 'No change vs prev';

  return (
    <View style={[styles.card, SpendlyShadows.card]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Spending Trends</Text>
        <View style={[styles.trendPill, { backgroundColor: badgeBg }]}>
          <Ionicons name={badgeIcon} size={13} color={badgeColor} />
          <Text style={[styles.trendText, { color: badgeColor }]}>
            {badgeText}
          </Text>
        </View>
      </View>

      <View style={styles.grid}>
        <View style={styles.statTile}>
          <Text style={styles.tileLabel}>This Week</Text>
          <Text style={styles.tileValue}>
            {formatINR(trends.weeklySpending)}
          </Text>
        </View>
        <View style={styles.statTile}>
          <Text style={styles.tileLabel}>This Month</Text>
          <Text style={styles.tileValue}>
            {formatINR(trends.monthlySpending)}
          </Text>
        </View>
        <View style={styles.statTile}>
          <Text style={styles.tileLabel}>Previous Period</Text>
          <Text style={styles.tileValue}>
            {formatINR(trends.previousPeriodSpending)}
          </Text>
        </View>
        <View style={styles.statTile}>
          <Text style={styles.tileLabel}>Avg Daily Spend</Text>
          <Text style={styles.tileValue}>
            {formatINR(trends.averageDailySpending)}
          </Text>
        </View>
      </View>

      <View style={styles.extremesRow}>
        <View style={styles.extremeBox}>
          <Text style={styles.extremeLabel}>Highest Spending Day</Text>
          <Text style={styles.extremeValue}>
            {trends.highestSpendingDay
              ? `${trends.highestSpendingDay.dateLabel} • ${formatINR(trends.highestSpendingDay.amount)}`
              : 'No data'}
          </Text>
        </View>
        <View style={styles.extremeBox}>
          <Text style={styles.extremeLabel}>Lowest Spending Day</Text>
          <Text style={styles.extremeValue}>
            {trends.lowestSpendingDay
              ? `${trends.lowestSpendingDay.dateLabel} • ${formatINR(trends.lowestSpendingDay.amount)}`
              : 'No data'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
  },
  trendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: SpendlyRadius.full,
  },
  trendText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 11.5,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
  },
  statTile: {
    width: '48.5%',
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
    gap: 3,
  },
  tileLabel: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
    color: SpendlyColors.textSecondary,
  },
  tileValue: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 15,
    color: SpendlyColors.text,
  },
  extremesRow: {
    gap: SpendlySpacing.sm,
  },
  extremeBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    paddingHorizontal: SpendlySpacing.md,
    paddingVertical: 10,
  },
  extremeLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
  },
  extremeValue: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12.5,
    color: SpendlyColors.text,
  },
});

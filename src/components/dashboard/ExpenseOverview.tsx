import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR } from '@/services/transactionService';
import { ExpenseOverviewData, OverviewPeriod } from '@/types/transaction';

interface ExpenseOverviewProps {
  data: ExpenseOverviewData;
  selectedPeriod: OverviewPeriod;
  onChangePeriod: (period: OverviewPeriod) => void;
  onPressManageExpenses?: () => void;
}

const PERIODS: { key: OverviewPeriod; label: string }[] = [
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' },
];

export function ExpenseOverview({
  data,
  selectedPeriod,
  onChangePeriod,
  onPressManageExpenses,
}: ExpenseOverviewProps) {
  const [chartWidth, setChartWidth] = useState(300);

  const handleLayout = (e: LayoutChangeEvent) => {
    const measured = Math.max(220, Math.floor(e.nativeEvent.layout.width));
    if (measured !== chartWidth) {
      setChartWidth(measured);
    }
  };

  const chartHeight = 160;
  const topPad = 14;
  const bottomPad = 26;
  const plotHeight = chartHeight - topPad - bottomPad;

  const maxValue = Math.max(
    1000,
    ...data.buckets.flatMap((b) => [b.income, b.expense])
  );

  const count = Math.max(1, data.buckets.length);
  const slotWidth = chartWidth / count;
  const barWidth = Math.min(14, Math.max(7, Math.floor(slotWidth * 0.24)));
  const barGap = 4;

  const trendBadgeBg =
    data.trendDirection === 'up'
      ? SpendlyColors.incomeSoft
      : data.trendDirection === 'down'
        ? SpendlyColors.secondarySoft
        : SpendlyColors.primarySoft;

  const trendColor =
    data.trendDirection === 'up'
      ? SpendlyColors.income
      : data.trendDirection === 'down'
        ? SpendlyColors.secondary
        : SpendlyColors.primary;

  const trendIcon: keyof typeof Ionicons.glyphMap =
    data.trendDirection === 'up'
      ? 'trending-up'
      : data.trendDirection === 'down'
        ? 'trending-down'
        : 'remove';

  return (
    <View style={[styles.card, SpendlyShadows.card]}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Expense Overview</Text>
          <Text style={styles.subtitle}>Income vs Expense</Text>
        </View>
        <View style={[styles.trendBadge, { backgroundColor: trendBadgeBg }]}>
          <Ionicons name={trendIcon} size={14} color={trendColor} />
          <Text style={[styles.trendText, { color: trendColor }]}>
            {data.trendLabel}
          </Text>
        </View>
      </View>

      <View style={styles.filterBar}>
        {PERIODS.map((period) => {
          const active = period.key === selectedPeriod;
          return (
            <Pressable
              key={period.key}
              onPress={() => onChangePeriod(period.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[styles.filterPill, active && styles.filterPillActive]}>
              <Text
                style={[
                  styles.filterText,
                  active && styles.filterTextActive,
                ]}>
                {period.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.chartWrapper} onLayout={handleLayout}>
        <Svg width={chartWidth} height={chartHeight}>
          {/* Subtle horizontal guide lines */}
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = topPad + plotHeight * (1 - ratio);
            return (
              <Line
                key={ratio}
                x1={0}
                y1={y}
                x2={chartWidth}
                y2={y}
                stroke={SpendlyColors.border}
                strokeDasharray="4 4"
                strokeWidth={1}
              />
            );
          })}

          {/* Baseline */}
          <Line
            x1={0}
            y1={topPad + plotHeight}
            x2={chartWidth}
            y2={topPad + plotHeight}
            stroke={SpendlyColors.border}
            strokeWidth={1.2}
          />

          {data.buckets.map((bucket, idx) => {
            const centerX = slotWidth * idx + slotWidth / 2;
            const incomeH =
              bucket.income > 0
                ? Math.max(4, (bucket.income / maxValue) * plotHeight)
                : 0;
            const expenseH =
              bucket.expense > 0
                ? Math.max(4, (bucket.expense / maxValue) * plotHeight)
                : 0;

            const incomeX = centerX - barWidth - barGap / 2;
            const expenseX = centerX + barGap / 2;

            return (
              <React.Fragment key={`${bucket.label}-${idx}`}>
                {incomeH > 0 ? (
                  <Rect
                    x={incomeX}
                    y={topPad + plotHeight - incomeH}
                    width={barWidth}
                    height={incomeH}
                    rx={4}
                    fill={SpendlyColors.income}
                  />
                ) : (
                  <Rect
                    x={incomeX}
                    y={topPad + plotHeight - 3}
                    width={barWidth}
                    height={3}
                    rx={1.5}
                    fill={SpendlyColors.border}
                  />
                )}

                {expenseH > 0 ? (
                  <Rect
                    x={expenseX}
                    y={topPad + plotHeight - expenseH}
                    width={barWidth}
                    height={expenseH}
                    rx={4}
                    fill={SpendlyColors.secondary}
                  />
                ) : (
                  <Rect
                    x={expenseX}
                    y={topPad + plotHeight - 3}
                    width={barWidth}
                    height={3}
                    rx={1.5}
                    fill={SpendlyColors.border}
                  />
                )}

                <SvgText
                  x={centerX}
                  y={chartHeight - 6}
                  fontSize={11}
                  fill={SpendlyColors.textSecondary}
                  textAnchor="middle">
                  {bucket.label}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      </View>

      <View style={styles.summaryFooter}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: SpendlyColors.income }]} />
          <View>
            <Text style={styles.legendLabel}>Period Income</Text>
            <Text style={styles.legendValue}>{formatINR(data.totalIncome)}</Text>
          </View>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: SpendlyColors.secondary }]} />
          <View>
            <Text style={styles.legendLabel}>Period Spending</Text>
            <Text style={styles.legendValue}>{formatINR(data.totalExpense)}</Text>
          </View>
        </View>
      </View>

      {onPressManageExpenses ? (
        <Pressable
          onPress={onPressManageExpenses}
          style={styles.manageLinkRow}
          hitSlop={6}>
          <Text style={styles.manageLinkText}>Manage Expenses</Text>
          <Ionicons
            name="arrow-forward"
            size={15}
            color={SpendlyColors.primary}
          />
        </Pressable>
      ) : null}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpendlySpacing.sm,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
    marginTop: 2,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: SpendlyRadius.full,
  },
  trendText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 11.5,
  },
  filterBar: {
    flexDirection: 'row',
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    padding: 4,
    gap: 4,
  },
  filterPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: SpendlyRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPillActive: {
    backgroundColor: SpendlyColors.primary,
  },
  filterText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.textSecondary,
  },
  filterTextActive: {
    color: SpendlyColors.white,
  },
  chartWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  summaryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
  },
  legendItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
    color: SpendlyColors.textSecondary,
  },
  legendValue: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 14,
    color: SpendlyColors.text,
    marginTop: 1,
  },
  summaryDivider: {
    width: 1,
    height: 28,
    backgroundColor: SpendlyColors.border,
    marginHorizontal: SpendlySpacing.md,
  },
  manageLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 2,
  },
  manageLinkText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
    color: SpendlyColors.primary,
  },
});

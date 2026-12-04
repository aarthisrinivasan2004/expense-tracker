import React, { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR } from '@/services/transactionService';
import { IncomeAnalysisSummary } from '@/types/analytics';

interface IncomeAnalysisCardProps {
  analysis: IncomeAnalysisSummary;
}

export function IncomeAnalysisCard({ analysis }: IncomeAnalysisCardProps) {
  const [chartWidth, setChartWidth] = useState(280);

  const handleLayout = (e: LayoutChangeEvent) => {
    const measured = Math.max(200, Math.floor(e.nativeEvent.layout.width));
    if (measured !== chartWidth) setChartWidth(measured);
  };

  const chartHeight = 110;
  const maxTrend = Math.max(1000, ...analysis.monthlyTrend.map((m) => m.amount));
  const slotWidth = chartWidth / Math.max(1, analysis.monthlyTrend.length);
  const barWidth = Math.min(22, Math.max(10, Math.floor(slotWidth * 0.45)));

  return (
    <View style={[styles.card, SpendlyShadows.card]}>
      <Text style={styles.title}>Income Analysis</Text>

      <View style={styles.topStats}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Total Income</Text>
          <Text style={[styles.statVal, { color: SpendlyColors.income }]}>
            {formatINR(analysis.totalIncome)}
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Avg Monthly</Text>
          <Text style={styles.statVal}>
            {formatINR(analysis.averageMonthlyIncome)}
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Top Source</Text>
          <Text style={styles.statVal} numberOfLines={1}>
            {analysis.highestSource?.name ?? 'None'}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.subTitle}>6-Month Income Trend</Text>
        <View onLayout={handleLayout}>
          <Svg width={chartWidth} height={chartHeight}>
            {analysis.monthlyTrend.map((m, idx) => {
              const barH =
                m.amount > 0 ? Math.max(4, (m.amount / maxTrend) * 74) : 3;
              const x = slotWidth * idx + (slotWidth - barWidth) / 2;
              const y = 82 - barH;

              return (
                <React.Fragment key={m.label}>
                  <Rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barH}
                    rx={4}
                    fill={
                      m.amount > 0 ? SpendlyColors.income : SpendlyColors.border
                    }
                  />
                  <SvgText
                    x={slotWidth * idx + slotWidth / 2}
                    y={chartHeight - 6}
                    fontSize={10.5}
                    fill={SpendlyColors.textSecondary}
                    textAnchor="middle">
                    {m.label}
                  </SvgText>
                </React.Fragment>
              );
            })}
          </Svg>
        </View>
      </View>

      {analysis.byCategory.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.subTitle}>Income by Category</Text>
          {analysis.byCategory.map((item) => (
            <View key={item.label} style={styles.breakRow}>
              <View style={styles.breakLeft}>
                <View style={[styles.dot, { backgroundColor: item.color }]} />
                <Text style={styles.breakLabel}>{item.label}</Text>
              </View>
              <Text style={styles.breakVal}>
                {formatINR(item.amount)} ({item.percentage}%)
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {analysis.byPaymentMethod.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.subTitle}>Income by Payment Method</Text>
          {analysis.byPaymentMethod.map((item) => (
            <View key={item.label} style={styles.breakRow}>
              <View style={styles.breakLeft}>
                <View style={[styles.dot, { backgroundColor: item.color }]} />
                <Text style={styles.breakLabel}>{item.label}</Text>
              </View>
              <Text style={styles.breakVal}>
                {formatINR(item.amount)} ({item.percentage}%)
              </Text>
            </View>
          ))}
        </View>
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
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
  },
  topStats: {
    flexDirection: 'row',
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
    gap: SpendlySpacing.sm,
  },
  statBox: {
    flex: 1,
    gap: 2,
  },
  statLabel: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
    color: SpendlyColors.textSecondary,
  },
  statVal: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 13.5,
    color: SpendlyColors.text,
  },
  section: {
    gap: SpendlySpacing.sm,
  },
  subTitle: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
    color: SpendlyColors.text,
  },
  breakRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
  },
  breakLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  breakLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: SpendlyColors.textSecondary,
  },
  breakVal: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.text,
  },
});

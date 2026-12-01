import React, { useEffect, useState } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR } from '@/services/transactionService';
import { ComparisonBucket, ComparisonGranularity } from '@/types/analytics';

interface IncomeVsExpenseChartProps {
  buckets: ComparisonBucket[];
  granularity: ComparisonGranularity;
  onChangeGranularity: (g: ComparisonGranularity) => void;
}

const GRANULARITIES: { key: ComparisonGranularity; label: string }[] = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' },
];

export function IncomeVsExpenseChart({
  buckets,
  granularity,
  onChangeGranularity,
}: IncomeVsExpenseChartProps) {
  const [chartWidth, setChartWidth] = useState(300);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  useEffect(() => {
    if (buckets.length > 0) {
      const nonEmpty = [...buckets]
        .reverse()
        .find((b) => b.income > 0 || b.expense > 0);
      setSelectedKey(nonEmpty?.key ?? buckets[buckets.length - 1].key);
    } else {
      setSelectedKey(null);
    }
  }, [buckets, granularity]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const measured = Math.max(220, Math.floor(e.nativeEvent.layout.width));
    if (measured !== chartWidth) setChartWidth(measured);
  };

  const selectedBucket =
    buckets.find((b) => b.key === selectedKey) ?? buckets[0] ?? null;

  const chartHeight = 164;
  const topPad = 14;
  const bottomPad = 26;
  const plotHeight = chartHeight - topPad - bottomPad;
  const maxVal = Math.max(
    1000,
    ...buckets.flatMap((b) => [b.income, b.expense])
  );
  const slotWidth = chartWidth / Math.max(1, buckets.length);
  const barWidth = Math.min(14, Math.max(6, Math.floor(slotWidth * 0.25)));
  const barGap = 3;

  return (
    <View style={[styles.card, SpendlyShadows.card]}>
      <View style={styles.header}>
        <Text style={styles.title}>Income vs Expense</Text>
        <Text style={styles.hint}>Tap a bar to inspect</Text>
      </View>

      <View style={styles.tabRow}>
        {GRANULARITIES.map((g) => {
          const active = g.key === granularity;
          return (
            <Pressable
              key={g.key}
              onPress={() => onChangeGranularity(g.key)}
              style={[styles.tabPill, active && styles.tabPillActive]}>
              <Text
                style={[styles.tabText, active && styles.tabTextActive]}>
                {g.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.chartWrap} onLayout={handleLayout}>
        <Svg width={chartWidth} height={chartHeight}>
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
          <Line
            x1={0}
            y1={topPad + plotHeight}
            x2={chartWidth}
            y2={topPad + plotHeight}
            stroke={SpendlyColors.border}
            strokeWidth={1.2}
          />

          {buckets.map((b, idx) => {
            const centerX = slotWidth * idx + slotWidth / 2;
            const isSelected = b.key === selectedKey;
            const incH =
              b.income > 0
                ? Math.max(4, (b.income / maxVal) * plotHeight)
                : 0;
            const expH =
              b.expense > 0
                ? Math.max(4, (b.expense / maxVal) * plotHeight)
                : 0;
            const incX = centerX - barWidth - barGap / 2;
            const expX = centerX + barGap / 2;

            return (
              <React.Fragment key={b.key}>
                {isSelected ? (
                  <Rect
                    x={slotWidth * idx + 2}
                    y={4}
                    width={Math.max(4, slotWidth - 4)}
                    height={plotHeight + topPad}
                    rx={8}
                    fill="rgba(108, 99, 255, 0.08)"
                    onPress={() => setSelectedKey(b.key)}
                  />
                ) : null}

                <Rect
                  x={incX}
                  y={incH > 0 ? topPad + plotHeight - incH : topPad + plotHeight - 3}
                  width={barWidth}
                  height={incH > 0 ? incH : 3}
                  rx={3}
                  fill={incH > 0 ? SpendlyColors.income : SpendlyColors.border}
                  onPress={() => setSelectedKey(b.key)}
                />

                <Rect
                  x={expX}
                  y={expH > 0 ? topPad + plotHeight - expH : topPad + plotHeight - 3}
                  width={barWidth}
                  height={expH > 0 ? expH : 3}
                  rx={3}
                  fill={expH > 0 ? SpendlyColors.secondary : SpendlyColors.border}
                  onPress={() => setSelectedKey(b.key)}
                />

                <SvgText
                  x={centerX}
                  y={chartHeight - 6}
                  fontSize={buckets.length > 8 ? 9 : 10.5}
                  fontWeight={isSelected ? '700' : '400'}
                  fill={
                    isSelected
                      ? SpendlyColors.primary
                      : SpendlyColors.textSecondary
                  }
                  textAnchor="middle"
                  onPress={() => setSelectedKey(b.key)}>
                  {b.label}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      </View>

      {selectedBucket ? (
        <View style={styles.detailStrip}>
          <Text style={styles.detailPeriod}>{selectedBucket.label}</Text>
          <View style={styles.detailMetrics}>
            <Text style={[styles.detailVal, { color: SpendlyColors.income }]}>
              +{formatINR(selectedBucket.income)}
            </Text>
            <Text style={[styles.detailVal, { color: SpendlyColors.secondary }]}>
              -{formatINR(selectedBucket.expense)}
            </Text>
            <Text style={[styles.detailVal, { color: SpendlyColors.primary }]}>
              Net {formatINR(selectedBucket.net)}
            </Text>
          </View>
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
    gap: SpendlySpacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
  },
  hint: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
    color: SpendlyColors.textMuted,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    padding: 4,
    gap: 4,
  },
  tabPill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: SpendlyRadius.sm,
    alignItems: 'center',
  },
  tabPillActive: {
    backgroundColor: SpendlyColors.primary,
  },
  tabText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  tabTextActive: {
    color: SpendlyColors.white,
  },
  chartWrap: {
    width: '100%',
    alignItems: 'center',
  },
  detailStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    paddingHorizontal: SpendlySpacing.md,
    paddingVertical: 10,
    gap: SpendlySpacing.sm,
  },
  detailPeriod: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 13,
    color: SpendlyColors.text,
  },
  detailMetrics: {
    flexDirection: 'row',
    gap: SpendlySpacing.md,
    flexWrap: 'wrap',
  },
  detailVal: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
  },
});

import React from 'react';
import { StyleSheet, View } from 'react-native';

import { SpendlyColors } from '@/constants/spendlyTheme';

interface BudgetProgressBarProps {
  usagePercent: number;
  height?: number;
  trackColor?: string;
}

export function getBudgetBarColor(usagePercent: number): string {
  if (usagePercent > 100) return SpendlyColors.error;
  if (usagePercent >= 90) return SpendlyColors.secondary;
  if (usagePercent >= 75) return SpendlyColors.warning;
  return SpendlyColors.income;
}

export function BudgetProgressBar({
  usagePercent,
  height = 8,
  trackColor = SpendlyColors.background,
}: BudgetProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, usagePercent));
  const fillColor = getBudgetBarColor(usagePercent);

  return (
    <View
      style={[
        styles.track,
        { height, borderRadius: height / 2, backgroundColor: trackColor },
      ]}>
      {clamped > 0 ? (
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              backgroundColor: fillColor,
              borderRadius: height / 2,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});

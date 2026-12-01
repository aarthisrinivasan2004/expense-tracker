import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BudgetProgressBar } from '@/components/budget/BudgetProgressBar';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR } from '@/services/transactionService';
import { OverallBudgetSummary } from '@/types/budget';

interface BudgetSummaryCardProps {
  summary: OverallBudgetSummary;
  alertCount: number;
  onPressAlerts?: () => void;
}

export function BudgetSummaryCard({
  summary,
  alertCount,
  onPressAlerts,
}: BudgetSummaryCardProps) {
  const isOver = summary.remainingBudget < 0;

  return (
    <View style={[styles.shadowWrapper, SpendlyShadows.button]}>
      <LinearGradient
        colors={[SpendlyColors.primary, SpendlyColors.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}>
        <View style={styles.decorCircle} />

        <View style={styles.topRow}>
          <View>
            <Text style={styles.label}>Total Monthly Budget</Text>
            <Text style={styles.totalValue}>
              {formatINR(summary.totalBudget)}
            </Text>
          </View>

          {onPressAlerts ? (
            <Pressable
              onPress={onPressAlerts}
              style={({ pressed }) => [
                styles.alertPill,
                pressed && styles.pressed,
              ]}>
              <Ionicons
                name="notifications-outline"
                size={14}
                color={SpendlyColors.white}
              />
              <Text style={styles.alertPillText}>
                {alertCount} {alertCount === 1 ? 'Alert' : 'Alerts'}
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressLabels}>
            <Text style={styles.progressTitle}>Overall Spending Progress</Text>
            <Text style={styles.progressPercent}>{summary.usagePercent}%</Text>
          </View>
          <BudgetProgressBar
            usagePercent={summary.usagePercent}
            height={10}
            trackColor="rgba(255, 255, 255, 0.22)"
          />
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metricBox}>
            <Text style={styles.metricLabel}>Total Spent</Text>
            <Text style={styles.metricValue}>
              {formatINR(summary.totalSpent)}
            </Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricBox}>
            <Text style={styles.metricLabel}>
              {isOver ? 'Exceeded By' : 'Remaining'}
            </Text>
            <Text
              style={[
                styles.metricValue,
                isOver ? { color: '#FFD2C8' } : null,
              ]}>
              {formatINR(Math.abs(summary.remainingBudget))}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  shadowWrapper: {
    borderRadius: SpendlyRadius.xl,
  },
  card: {
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    overflow: 'hidden',
    gap: SpendlySpacing.lg,
  },
  decorCircle: {
    position: 'absolute',
    top: -38,
    right: -28,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SpendlySpacing.md,
  },
  label: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.84)',
    marginBottom: 4,
  },
  totalValue: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 30,
    color: SpendlyColors.white,
    letterSpacing: -0.6,
  },
  alertPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: SpendlyRadius.full,
  },
  alertPillText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
    color: SpendlyColors.white,
  },
  pressed: {
    opacity: 0.8,
  },
  progressSection: {
    gap: 8,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  progressPercent: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 13,
    color: SpendlyColors.white,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
  },
  metricBox: {
    flex: 1,
    gap: 2,
  },
  metricDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: SpendlySpacing.md,
  },
  metricLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 11.5,
    color: 'rgba(255, 255, 255, 0.78)',
  },
  metricValue: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
    color: SpendlyColors.white,
  },
});

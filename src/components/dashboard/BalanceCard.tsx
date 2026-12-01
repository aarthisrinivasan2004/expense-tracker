import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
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
import { FinancialSummary } from '@/types/transaction';

interface BalanceCardProps {
  summary: FinancialSummary;
}

export function BalanceCard({ summary }: BalanceCardProps) {
  return (
    <View style={[styles.shadowWrapper, SpendlyShadows.button]}>
      <LinearGradient
        colors={[SpendlyColors.primary, SpendlyColors.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}>
        <View style={styles.decorTopRight} />
        <View style={styles.decorBottomLeft} />

        <View style={styles.topRow}>
          <View>
            <Text style={styles.label}>Total Balance</Text>
            <Text style={styles.totalAmount}>{formatINR(summary.totalBalance)}</Text>
          </View>
          <View style={styles.availablePill}>
            <Text style={styles.availableLabel}>Available</Text>
            <Text style={styles.availableValue}>{formatINR(summary.availableBalance)}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <View style={[styles.metricIconWrap, styles.incomeIconBg]}>
              <Ionicons name="arrow-down" size={16} color={SpendlyColors.income} />
            </View>
            <View>
              <Text style={styles.metricLabel}>Total Income</Text>
              <Text style={styles.metricValue}>{formatINR(summary.totalIncome)}</Text>
            </View>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricItem}>
            <View style={[styles.metricIconWrap, styles.expenseIconBg]}>
              <Ionicons name="arrow-up" size={16} color={SpendlyColors.secondary} />
            </View>
            <View>
              <Text style={styles.metricLabel}>Total Expenses</Text>
              <Text style={styles.metricValue}>{formatINR(summary.totalExpenses)}</Text>
            </View>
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
  },
  decorTopRight: {
    position: 'absolute',
    top: -36,
    right: -28,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  decorBottomLeft: {
    position: 'absolute',
    bottom: -44,
    left: -20,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255, 128, 102, 0.16)',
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
    color: 'rgba(255, 255, 255, 0.82)',
    marginBottom: 4,
  },
  totalAmount: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 32,
    color: SpendlyColors.white,
    letterSpacing: -0.8,
  },
  availablePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: SpendlyRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'flex-end',
  },
  availableLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.78)',
  },
  availableValue: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.white,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    marginVertical: SpendlySpacing.lg,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  metricDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    marginHorizontal: SpendlySpacing.md,
  },
  metricIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  incomeIconBg: {
    backgroundColor: SpendlyColors.incomeSoft,
  },
  expenseIconBg: {
    backgroundColor: SpendlyColors.secondarySoft,
  },
  metricLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.78)',
  },
  metricValue: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
    color: SpendlyColors.white,
    marginTop: 2,
  },
});

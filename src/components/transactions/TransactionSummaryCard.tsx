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

interface TransactionSummaryCardProps {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  transactionCount: number;
}

export function TransactionSummaryCard({
  totalIncome,
  totalExpenses,
  netBalance,
  transactionCount,
}: TransactionSummaryCardProps) {
  return (
    <View style={[styles.card, SpendlyShadows.card]}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.netLabel}>Net Balance</Text>
          <Text
            style={[
              styles.netValue,
              {
                color:
                  netBalance >= 0 ? SpendlyColors.text : SpendlyColors.secondary,
              },
            ]}>
            {formatINR(netBalance)}
          </Text>
        </View>
        <View style={styles.countBadge}>
          <Ionicons
            name="swap-vertical"
            size={14}
            color={SpendlyColors.primary}
          />
          <Text style={styles.countText}>
            {transactionCount} {transactionCount === 1 ? 'item' : 'items'}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.metricsRow}>
        <View style={styles.metricBox}>
          <View style={[styles.iconWrap, styles.incomeBg]}>
            <Ionicons name="arrow-down" size={16} color={SpendlyColors.income} />
          </View>
          <View style={styles.metricTextWrap}>
            <Text style={styles.metricLabel}>Total Income</Text>
            <Text style={[styles.metricValue, { color: SpendlyColors.income }]}>
              +{formatINR(totalIncome)}
            </Text>
          </View>
        </View>

        <View style={styles.verticalDivider} />

        <View style={styles.metricBox}>
          <View style={[styles.iconWrap, styles.expenseBg]}>
            <Ionicons
              name="arrow-up"
              size={16}
              color={SpendlyColors.secondary}
            />
          </View>
          <View style={styles.metricTextWrap}>
            <Text style={styles.metricLabel}>Total Expenses</Text>
            <Text
              style={[styles.metricValue, { color: SpendlyColors.secondary }]}>
              -{formatINR(totalExpenses)}
            </Text>
          </View>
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
    gap: SpendlySpacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SpendlySpacing.md,
  },
  netLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
    marginBottom: 3,
  },
  netValue: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 26,
    letterSpacing: -0.5,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: SpendlyColors.primarySoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: SpendlyRadius.full,
  },
  countText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
    color: SpendlyColors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: SpendlyColors.background,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  verticalDivider: {
    width: 1,
    height: 32,
    backgroundColor: SpendlyColors.background,
    marginHorizontal: SpendlySpacing.md,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  incomeBg: {
    backgroundColor: SpendlyColors.incomeSoft,
  },
  expenseBg: {
    backgroundColor: SpendlyColors.secondarySoft,
  },
  metricTextWrap: {
    flex: 1,
  },
  metricLabel: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
    color: SpendlyColors.textSecondary,
  },
  metricValue: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 14.5,
    marginTop: 1,
  },
});

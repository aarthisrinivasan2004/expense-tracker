import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR } from '@/services/transactionService';
import {
  AnalyticsDateRangePreset,
  AnalyticsSummary,
} from '@/types/analytics';

interface AnalyticsSummaryGridProps {
  summary: AnalyticsSummary;
  preset: AnalyticsDateRangePreset;
  customStart: string;
  customEnd: string;
  rangeLabel: string;
  onChangePreset: (preset: AnalyticsDateRangePreset) => void;
  onChangeCustomStart: (val: string) => void;
  onChangeCustomEnd: (val: string) => void;
}

const PRESETS: { key: AnalyticsDateRangePreset; label: string }[] = [
  { key: 'this_week', label: 'This Week' },
  { key: 'this_month', label: 'This Month' },
  { key: 'last_month', label: 'Last Month' },
  { key: 'last_3_months', label: 'Last 3 Months' },
  { key: 'this_year', label: 'This Year' },
  { key: 'custom', label: 'Custom' },
];

export function AnalyticsSummaryGrid({
  summary,
  preset,
  customStart,
  customEnd,
  rangeLabel,
  onChangePreset,
  onChangeCustomStart,
  onChangeCustomEnd,
}: AnalyticsSummaryGridProps) {
  const cards: {
    label: string;
    value: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    bg: string;
  }[] = [
    {
      label: 'Total Income',
      value: formatINR(summary.totalIncome),
      icon: 'arrow-down-circle-outline',
      color: SpendlyColors.income,
      bg: SpendlyColors.incomeSoft,
    },
    {
      label: 'Total Expenses',
      value: formatINR(summary.totalExpenses),
      icon: 'arrow-up-circle-outline',
      color: SpendlyColors.secondary,
      bg: SpendlyColors.secondarySoft,
    },
    {
      label: 'Net Savings',
      value: formatINR(summary.netSavings),
      icon: 'wallet-outline',
      color: SpendlyColors.primary,
      bg: SpendlyColors.primarySoft,
    },
    {
      label: 'Savings Rate',
      value: `${summary.savingsRate}%`,
      icon: 'trending-up-outline',
      color: '#0D9488',
      bg: '#E6FFFA',
    },
    {
      label: 'Avg Daily Spend',
      value: formatINR(summary.averageDailySpending),
      icon: 'calendar-outline',
      color: '#4E6AF3',
      bg: '#EDF0FF',
    },
    {
      label: 'Top Category',
      value: summary.highestSpendingCategory ?? 'None',
      icon: 'flame-outline',
      color: '#D97706',
      bg: '#FEF3C7',
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.presetsRow}>
        {PRESETS.map((p) => {
          const active = p.key === preset;
          return (
            <Pressable
              key={p.key}
              onPress={() => onChangePreset(p.key)}
              style={[styles.presetChip, active && styles.presetChipActive]}>
              <Text
                style={[
                  styles.presetText,
                  active && styles.presetTextActive,
                ]}>
                {p.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {preset === 'custom' ? (
        <View style={[styles.customBox, SpendlyShadows.card]}>
          <View style={styles.customField}>
            <Text style={styles.customLabel}>From (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.customInput}
              placeholder="2026-11-01"
              placeholderTextColor={SpendlyColors.textMuted}
              value={customStart}
              onChangeText={onChangeCustomStart}
            />
          </View>
          <View style={styles.customField}>
            <Text style={styles.customLabel}>To (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.customInput}
              placeholder="2026-12-01"
              placeholderTextColor={SpendlyColors.textMuted}
              value={customEnd}
              onChangeText={onChangeCustomEnd}
            />
          </View>
        </View>
      ) : null}

      <Text style={styles.rangeCaption}>Showing: {rangeLabel}</Text>

      <View style={styles.grid}>
        {cards.map((item) => (
          <View key={item.label} style={[styles.card, SpendlyShadows.card]}>
            <View style={[styles.iconBox, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={18} color={item.color} />
            </View>
            <Text style={styles.cardLabel}>{item.label}</Text>
            <Text style={styles.cardValue} numberOfLines={1}>
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SpendlySpacing.md,
  },
  presetsRow: {
    gap: SpendlySpacing.sm,
    paddingVertical: 2,
  },
  presetChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: SpendlyRadius.full,
    backgroundColor: SpendlyColors.card,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  presetChipActive: {
    backgroundColor: SpendlyColors.primary,
    borderColor: SpendlyColors.primary,
  },
  presetText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
  },
  presetTextActive: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.white,
  },
  customBox: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.lg,
    padding: SpendlySpacing.md,
  },
  customField: {
    flex: 1,
    gap: 4,
  },
  customLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 11,
    color: SpendlyColors.textSecondary,
  },
  customInput: {
    backgroundColor: SpendlyColors.background,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
    borderRadius: SpendlyRadius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    color: SpendlyColors.text,
  },
  rangeCaption: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
  },
  card: {
    width: '48.5%',
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.lg,
    padding: SpendlySpacing.lg,
    gap: 6,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  cardLabel: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  cardValue: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
  },
});

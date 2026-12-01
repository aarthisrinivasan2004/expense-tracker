import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { BudgetAlertCard } from '@/components/budget/BudgetAlertCard';
import { AVAILABLE_ALERT_THRESHOLDS } from '@/constants/budgetCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useBudgets } from '@/context/BudgetContext';

export default function BudgetAlertsScreen() {
  const router = useRouter();
  const { alerts } = useBudgets();

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.title}>Budget Alerts</Text>
        <Text style={styles.subtitle}>
          Real-time notifications based on your configured spending thresholds.
        </Text>
      </View>

      {alerts.length === 0 ? (
        <View style={[styles.emptyCard, SpendlyShadows.card]}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="checkmark-circle-outline"
              size={30}
              color={SpendlyColors.income}
            />
          </View>
          <Text style={styles.emptyTitle}>All Budgets Looking Healthy</Text>
          <Text style={styles.emptyText}>
            None of your active budgets have crossed their alert thresholds yet.
          </Text>
        </View>
      ) : (
        <View style={styles.alertsList}>
          {alerts.map((alert) => (
            <BudgetAlertCard
              key={alert.id}
              alert={alert}
              onPress={() => router.push(`/budget/${alert.budgetId}`)}
            />
          ))}
        </View>
      )}

      <View style={[styles.legendCard, SpendlyShadows.card]}>
        <Text style={styles.legendTitle}>Alert Threshold Levels</Text>
        {AVAILABLE_ALERT_THRESHOLDS.map((item) => (
          <View key={item.value} style={styles.legendRow}>
            <View style={styles.legendBadge}>
              <Text style={styles.legendBadgeText}>{item.value}%</Text>
            </View>
            <View style={styles.legendBody}>
              <Text style={styles.legendLabel}>{item.label}</Text>
              <Text style={styles.legendDesc}>{item.description}</Text>
            </View>
          </View>
        ))}
      </View>
    </AuthScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: SpendlySpacing.xl,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 26,
    color: SpendlyColors.text,
    letterSpacing: -0.4,
    marginBottom: SpendlySpacing.xs,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 14.5,
    color: SpendlyColors.textSecondary,
  },
  alertsList: {
    gap: SpendlySpacing.md,
    marginBottom: SpendlySpacing.xl,
  },
  emptyCard: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xxl,
    alignItems: 'center',
    gap: SpendlySpacing.sm,
    marginBottom: SpendlySpacing.xl,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: SpendlyColors.incomeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
    textAlign: 'center',
  },
  emptyText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13.5,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
  },
  legendCard: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.md,
  },
  legendTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 15,
    color: SpendlyColors.text,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  legendBadge: {
    width: 48,
    paddingVertical: 5,
    borderRadius: SpendlyRadius.sm,
    backgroundColor: SpendlyColors.primarySoft,
    alignItems: 'center',
  },
  legendBadgeText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 12,
    color: SpendlyColors.primary,
  },
  legendBody: {
    flex: 1,
  },
  legendLabel: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
    color: SpendlyColors.text,
  },
  legendDesc: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
});

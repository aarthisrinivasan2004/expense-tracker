import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ALERT_SEVERITY_STYLES } from '@/constants/budgetCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR } from '@/services/transactionService';
import { BudgetAlertItem } from '@/types/budget';

interface BudgetAlertCardProps {
  alert: BudgetAlertItem;
  onPress?: () => void;
}

export function BudgetAlertCard({ alert, onPress }: BudgetAlertCardProps) {
  const style = ALERT_SEVERITY_STYLES[alert.severity];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.card,
        SpendlyShadows.card,
        pressed && onPress ? styles.pressed : null,
      ]}>
      <View style={[styles.iconBox, { backgroundColor: style.bg }]}>
        <Ionicons name={style.icon} size={22} color={style.color} />
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.budgetName} numberOfLines={1}>
            {alert.budgetName}
          </Text>
          <View style={[styles.badge, { backgroundColor: style.bg }]}>
            <Text style={[styles.badgeText, { color: style.color }]}>
              {alert.usagePercent}%
            </Text>
          </View>
        </View>
        <Text style={[styles.alertTitle, { color: style.color }]}>
          {alert.title}
        </Text>
        <Text style={styles.message}>{alert.message}</Text>
        <Text style={styles.amounts}>
          {formatINR(alert.spent)} spent of {formatINR(alert.limit)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.lg,
    padding: SpendlySpacing.lg,
    gap: SpendlySpacing.md,
    alignItems: 'flex-start',
  },
  pressed: {
    opacity: 0.8,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 3,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  budgetName: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 15,
    color: SpendlyColors.text,
    flex: 1,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: SpendlyRadius.full,
  },
  badgeText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 11.5,
  },
  alertTitle: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
  },
  message: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12.5,
    lineHeight: 18,
    color: SpendlyColors.textSecondary,
  },
  amounts: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.text,
    marginTop: 2,
  },
});

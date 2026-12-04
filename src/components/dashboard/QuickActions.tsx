import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';

export type QuickActionKey = 'add-income' | 'add-expense' | 'transfer' | 'view-reports';

interface QuickActionsProps {
  onSelectAction: (action: QuickActionKey) => void;
}

const ACTIONS: {
  key: QuickActionKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
}[] = [
  {
    key: 'add-income',
    label: 'Add Income',
    icon: 'add-circle-outline',
    color: SpendlyColors.income,
    bg: SpendlyColors.incomeSoft,
  },
  {
    key: 'add-expense',
    label: 'Add Expense',
    icon: 'remove-circle-outline',
    color: SpendlyColors.secondary,
    bg: SpendlyColors.secondarySoft,
  },
  {
    key: 'transfer',
    label: 'Transfer',
    icon: 'swap-horizontal-outline',
    color: SpendlyColors.primary,
    bg: SpendlyColors.primarySoft,
  },
  {
    key: 'view-reports',
    label: 'View Reports',
    icon: 'bar-chart-outline',
    color: '#4E6AF3',
    bg: '#EDF0FF',
  },
];

export function QuickActions({ onSelectAction }: QuickActionsProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.grid}>
        {ACTIONS.map((item) => (
          <Pressable
            key={item.key}
            onPress={() => onSelectAction(item.key)}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            style={({ pressed }) => [
              styles.actionCard,
              SpendlyShadows.card,
              pressed && styles.pressed,
            ]}>
            <View style={[styles.iconCircle, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={22} color={item.color} />
            </View>
            <Text style={styles.actionLabel} numberOfLines={2}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: SpendlySpacing.md,
  },
  sectionTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
    letterSpacing: -0.2,
  },
  grid: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
  },
  actionCard: {
    flex: 1,
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.lg,
    paddingVertical: SpendlySpacing.md,
    paddingHorizontal: SpendlySpacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpendlySpacing.sm,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 11.5,
    lineHeight: 15,
    color: SpendlyColors.text,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
});

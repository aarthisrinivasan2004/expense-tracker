import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EXPENSE_CATEGORIES } from '@/constants/expenseCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { ExpenseCategory } from '@/types/transaction';

interface ExpenseCategorySelectorProps {
  selected: ExpenseCategory;
  onSelect: (category: ExpenseCategory) => void;
}

export function ExpenseCategorySelector({
  selected,
  onSelect,
}: ExpenseCategorySelectorProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Expense Category</Text>
      <View style={styles.grid}>
        {EXPENSE_CATEGORIES.map((item) => {
          const isSelected = item.value === selected;
          return (
            <Pressable
              key={item.value}
              onPress={() => onSelect(item.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.chip,
                isSelected && {
                  borderColor: item.color,
                  backgroundColor: item.bg,
                },
              ]}>
              <Ionicons
                name={item.icon}
                size={16}
                color={isSelected ? item.color : SpendlyColors.textSecondary}
              />
              <Text
                style={[
                  styles.chipText,
                  isSelected && {
                    color: item.color,
                    fontFamily: SpendlyFonts.semiBold,
                  },
                ]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SpendlySpacing.lg,
  },
  label: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.text,
    marginBottom: SpendlySpacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: SpendlyRadius.md,
    backgroundColor: SpendlyColors.background,
    borderWidth: 1.5,
    borderColor: SpendlyColors.border,
  },
  chipText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: SpendlyColors.textSecondary,
  },
});

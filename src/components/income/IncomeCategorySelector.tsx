import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { INCOME_CATEGORIES } from '@/constants/incomeCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { IncomeCategory } from '@/types/transaction';

interface IncomeCategorySelectorProps {
  selected: IncomeCategory;
  onSelect: (category: IncomeCategory) => void;
}

export function IncomeCategorySelector({
  selected,
  onSelect,
}: IncomeCategorySelectorProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Income Category</Text>
      <View style={styles.grid}>
        {INCOME_CATEGORIES.map((item) => {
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

import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { BudgetForm } from '@/components/budget/BudgetForm';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useBudgets } from '@/context/BudgetContext';
import { BudgetPayload } from '@/types/budget';
import { ExpenseCategory } from '@/types/transaction';

export default function AddBudgetScreen() {
  const router = useRouter();
  const { category } = useLocalSearchParams<{ category?: string }>();
  const { addBudget } = useBudgets();

  const initialCategory =
    typeof category === 'string' && category.length > 0
      ? (category as ExpenseCategory)
      : undefined;

  const handleSubmit = async (payload: BudgetPayload) => {
    await addBudget(payload);
    Alert.alert('Budget Created', 'Your new budget is now active.', [
      {
        text: 'OK',
        onPress: () => router.back(),
      },
    ]);
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.title}>Create Budget</Text>
        <Text style={styles.subtitle}>
          Set a spending limit for a period or specific category.
        </Text>
      </View>

      <BudgetForm
        initialValues={{
          categoryId: initialCategory,
          name: initialCategory ? `${initialCategory} Budget` : '',
        }}
        submitLabel="Save Budget"
        onSubmit={handleSubmit}
        onCancel={() => router.back()}
      />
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
});

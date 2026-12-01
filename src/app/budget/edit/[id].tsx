import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import { BudgetForm } from '@/components/budget/BudgetForm';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useBudgets } from '@/context/BudgetContext';
import { formatYMD } from '@/services/budgetService';
import { BudgetPayload } from '@/types/budget';

export default function EditBudgetScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getBudgetProgressById, updateBudget } = useBudgets();

  const progress = typeof id === 'string' ? getBudgetProgressById(id) : undefined;

  if (!progress) {
    return (
      <AuthScreenWrapper onBack={() => router.back()}>
        <View style={[styles.notFoundCard, SpendlyShadows.card]}>
          <Ionicons
            name="alert-circle-outline"
            size={36}
            color={SpendlyColors.textMuted}
          />
          <Text style={styles.notFoundTitle}>Budget not found</Text>
          <SecondaryButton
            title="Go Back"
            onPress={() => router.back()}
            style={styles.backBtn}
          />
        </View>
      </AuthScreenWrapper>
    );
  }

  const { budget } = progress;

  const handleSave = async (payload: BudgetPayload) => {
    await updateBudget(budget.id, payload);
    Alert.alert('Budget Updated', 'Your budget changes have been saved.', [
      {
        text: 'OK',
        onPress: () => router.back(),
      },
    ]);
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.title}>Edit Budget</Text>
        <Text style={styles.subtitle}>
          Adjust your budget limit, period, or alert thresholds.
        </Text>
      </View>

      <BudgetForm
        initialValues={{
          name: budget.name,
          amount: String(budget.amount),
          type: budget.type,
          categoryId: budget.categoryId,
          startDate: formatYMD(new Date(budget.startDate)),
          endDate: formatYMD(new Date(budget.endDate)),
          alertThresholds: budget.alertThresholds,
        }}
        submitLabel="Save Changes"
        onSubmit={handleSave}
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
  notFoundCard: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xxl,
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  notFoundTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 18,
    color: SpendlyColors.text,
  },
  backBtn: {
    width: '100%',
  },
});

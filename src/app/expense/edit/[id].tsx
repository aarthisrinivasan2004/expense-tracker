import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import { ExpenseForm } from '@/components/expense/ExpenseForm';
import { toDateInputString } from '@/components/income/IncomeForm';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useTransactions } from '@/context/TransactionContext';
import { ExpensePayload } from '@/types/expense';

export default function EditExpenseScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getExpenseById, updateExpense } = useTransactions();

  const expense = typeof id === 'string' ? getExpenseById(id) : undefined;

  if (!expense) {
    return (
      <AuthScreenWrapper onBack={() => router.back()}>
        <View style={[styles.notFoundCard, SpendlyShadows.card]}>
          <Ionicons
            name="alert-circle-outline"
            size={36}
            color={SpendlyColors.textMuted}
          />
          <Text style={styles.notFoundTitle}>Expense record not found</Text>
          <SecondaryButton
            title="Go Back"
            onPress={() => router.back()}
            style={styles.backBtn}
          />
        </View>
      </AuthScreenWrapper>
    );
  }

  const handleSaveChanges = async (payload: ExpensePayload) => {
    await updateExpense(expense.id, payload);
    Alert.alert('Changes Saved', 'Your expense record has been updated.', [
      {
        text: 'OK',
        onPress: () => router.back(),
      },
    ]);
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.title}>Edit Expense</Text>
        <Text style={styles.subtitle}>
          Update the details of this expense record.
        </Text>
      </View>

      <ExpenseForm
        initialValues={{
          title: expense.title,
          amount: String(expense.amount),
          category: expense.category,
          date: toDateInputString(new Date(expense.date)),
          paymentMethod: expense.paymentMethod,
          description: expense.description ?? '',
        }}
        submitLabel="Save Changes"
        onSubmit={handleSaveChanges}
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

import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { ExpenseForm } from '@/components/expense/ExpenseForm';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useTransactions } from '@/context/TransactionContext';
import { ExpensePayload } from '@/types/expense';

export default function AddExpenseScreen() {
  const router = useRouter();
  const { addExpense } = useTransactions();

  const handleSubmit = async (payload: ExpensePayload) => {
    await addExpense(payload);
    Alert.alert('Expense Saved', 'Your expense record has been added.', [
      {
        text: 'OK',
        onPress: () => router.back(),
      },
    ]);
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.title}>Add Expense</Text>
        <Text style={styles.subtitle}>
          Log a new purchase, bill, or daily expense.
        </Text>
      </View>

      <ExpenseForm
        submitLabel="Save Expense"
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

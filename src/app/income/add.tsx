import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { IncomeForm } from '@/components/income/IncomeForm';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useTransactions } from '@/context/TransactionContext';
import { IncomePayload } from '@/types/income';

export default function AddIncomeScreen() {
  const router = useRouter();
  const { addIncome } = useTransactions();

  const handleSubmit = async (payload: IncomePayload) => {
    await addIncome(payload);
    Alert.alert('Income Saved', 'Your income record has been added.', [
      {
        text: 'OK',
        onPress: () => router.back(),
      },
    ]);
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.title}>Add Income</Text>
        <Text style={styles.subtitle}>
          Record a new salary, freelance, or other income entry.
        </Text>
      </View>

      <IncomeForm
        submitLabel="Save Income"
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

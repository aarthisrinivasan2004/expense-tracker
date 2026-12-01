import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import { IncomeForm, toDateInputString } from '@/components/income/IncomeForm';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useTransactions } from '@/context/TransactionContext';
import { IncomePayload } from '@/types/income';

export default function EditIncomeScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getIncomeById, updateIncome } = useTransactions();

  const income = typeof id === 'string' ? getIncomeById(id) : undefined;

  if (!income) {
    return (
      <AuthScreenWrapper onBack={() => router.back()}>
        <View style={[styles.notFoundCard, SpendlyShadows.card]}>
          <Ionicons
            name="alert-circle-outline"
            size={36}
            color={SpendlyColors.textMuted}
          />
          <Text style={styles.notFoundTitle}>Income record not found</Text>
          <SecondaryButton
            title="Go Back"
            onPress={() => router.back()}
            style={styles.backBtn}
          />
        </View>
      </AuthScreenWrapper>
    );
  }

  const handleSaveChanges = async (payload: IncomePayload) => {
    await updateIncome(income.id, payload);
    Alert.alert('Changes Saved', 'Your income record has been updated.', [
      {
        text: 'OK',
        onPress: () => router.back(),
      },
    ]);
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.title}>Edit Income</Text>
        <Text style={styles.subtitle}>
          Update the details of this income record.
        </Text>
      </View>

      <IncomeForm
        initialValues={{
          title: income.title,
          amount: String(income.amount),
          category: income.category,
          date: toDateInputString(new Date(income.date)),
          paymentMethod: income.paymentMethod,
          description: income.description ?? '',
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

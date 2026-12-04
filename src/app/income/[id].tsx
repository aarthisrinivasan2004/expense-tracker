import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import { IncomeDetailsCard } from '@/components/income/IncomeDetailsCard';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useTransactions } from '@/context/TransactionContext';

export default function IncomeDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getIncomeById, deleteIncome } = useTransactions();

  const income = typeof id === 'string' ? getIncomeById(id) : undefined;

  const handleDelete = () => {
    if (!income) return;
    Alert.alert(
      'Delete Income',
      `Are you sure you want to delete "${income.title}"? This will also update your Dashboard balance.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteIncome(income.id);
            router.back();
          },
        },
      ]
    );
  };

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
          <Text style={styles.notFoundText}>
            This income entry may have been deleted.
          </Text>
          <SecondaryButton
            title="Go Back"
            onPress={() => router.back()}
            style={styles.backBtn}
          />
        </View>
      </AuthScreenWrapper>
    );
  }

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.title}>Income Details</Text>
      </View>

      <IncomeDetailsCard
        income={income}
        onEdit={() => router.push(`/income/edit/${income.id}`)}
        onDelete={handleDelete}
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
  notFoundText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 14,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
  },
  backBtn: {
    width: '100%',
    marginTop: SpendlySpacing.sm,
  },
});

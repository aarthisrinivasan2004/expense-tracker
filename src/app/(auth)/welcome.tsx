import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import { SpendlyIllustration } from '@/components/auth/SpendlyIllustration';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';

const FEATURES = [
  {
    icon: 'wallet-outline' as const,
    label: 'Daily Tracking',
    color: SpendlyColors.primary,
    bg: SpendlyColors.primarySoft,
  },
  {
    icon: 'pie-chart-outline' as const,
    label: 'Smart Budgets',
    color: SpendlyColors.secondary,
    bg: SpendlyColors.secondarySoft,
  },
  {
    icon: 'trending-up-outline' as const,
    label: 'Clear Insights',
    color: SpendlyColors.income,
    bg: SpendlyColors.incomeSoft,
  },
];

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <AuthScreenWrapper showBackButton={false}>
      <View style={styles.container}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="wallet" size={18} color={SpendlyColors.white} />
          </View>
          <Text style={styles.brandName}>Spendly</Text>
        </View>

        <View style={styles.illustrationCard}>
          <SpendlyIllustration variant="welcome" size={260} />
        </View>

        <View style={styles.featureRow}>
          {FEATURES.map((item) => (
            <View key={item.label} style={[styles.featurePill, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={14} color={item.color} />
              <Text style={[styles.featureLabel, { color: item.color }]}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.copySection}>
          <Text style={styles.headline}>Take control of your everyday finances</Text>
          <Text style={styles.subtitle}>
            Track income and expenses, set monthly budgets, and grow your savings with clarity.
          </Text>
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            title="Get Started"
            onPress={() => router.push('/(auth)/signup')}
          />
          <SecondaryButton
            title="I Already Have an Account"
            onPress={() => router.push('/(auth)/login')}
          />
        </View>
      </View>
    </AuthScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: SpendlySpacing.sm,
    gap: SpendlySpacing.xl,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpendlySpacing.sm,
  },
  logoBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: SpendlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 22,
    color: SpendlyColors.text,
    letterSpacing: -0.3,
  },
  illustrationCard: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    paddingVertical: SpendlySpacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...SpendlyShadows.card,
  },
  featureRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SpendlySpacing.sm,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: SpendlyRadius.full,
  },
  featureLabel: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
  },
  copySection: {
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  headline: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 26,
    lineHeight: 33,
    color: SpendlyColors.text,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SpendlySpacing.sm,
  },
  actions: {
    gap: SpendlySpacing.md,
  },
});

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useAuth } from '@/context/AuthContext';

export default function AuthenticatedPlaceholderScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/welcome');
  };

  return (
    <AuthScreenWrapper showBackButton={false}>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.badge}>
            <Ionicons name="checkmark-circle" size={18} color={SpendlyColors.income} />
            <Text style={styles.badgeText}>Authenticated</Text>
          </View>

          <Text style={styles.title}>Welcome, {user?.fullName ?? 'User'}</Text>
          <Text style={styles.email}>{user?.email}</Text>

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Module 1 Complete</Text>
            <Text style={styles.infoText}>
              Authentication is active. This screen is a placeholder ready for Module 2: Dashboard.
            </Text>
          </View>

          <SecondaryButton
            title="Sign Out"
            onPress={handleSignOut}
            style={styles.signOutButton}
          />
        </View>
      </View>
    </AuthScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    alignItems: 'center',
    ...SpendlyShadows.card,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SpendlyColors.incomeSoft,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: SpendlyRadius.full,
    marginBottom: SpendlySpacing.lg,
  },
  badgeText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.income,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 24,
    color: SpendlyColors.text,
    textAlign: 'center',
  },
  email: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 14,
    color: SpendlyColors.textSecondary,
    marginTop: 4,
    marginBottom: SpendlySpacing.xl,
  },
  infoBox: {
    backgroundColor: SpendlyColors.primarySoft,
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.lg,
    width: '100%',
    marginBottom: SpendlySpacing.xl,
  },
  infoTitle: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14,
    color: SpendlyColors.primaryDark,
    marginBottom: 4,
  },
  infoText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: SpendlyColors.textSecondary,
  },
  signOutButton: {
    width: '100%',
  },
});

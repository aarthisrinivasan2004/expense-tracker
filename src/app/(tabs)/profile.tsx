import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SecondaryButton } from '@/components/auth/SecondaryButton';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useAuth } from '@/context/AuthContext';

export default function ProfileTabScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/welcome');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={[styles.card, SpendlyShadows.card]}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={32} color={SpendlyColors.primary} />
          </View>

          <Text style={styles.name}>{user?.fullName ?? 'Spendly User'}</Text>
          <Text style={styles.email}>{user?.email ?? ''}</Text>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>Module 8 • Full Profile Coming Soon</Text>
          </View>

          <SecondaryButton
            title="Sign Out"
            onPress={handleSignOut}
            style={styles.signOutBtn}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: SpendlyColors.background,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SpendlySpacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xxl,
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: SpendlyColors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpendlySpacing.sm,
  },
  name: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 22,
    color: SpendlyColors.text,
  },
  email: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 14,
    color: SpendlyColors.textSecondary,
    marginBottom: SpendlySpacing.md,
  },
  badge: {
    backgroundColor: SpendlyColors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: SpendlyRadius.full,
    marginBottom: SpendlySpacing.lg,
  },
  badgeText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
    color: SpendlyColors.primary,
  },
  signOutBtn: {
    width: '100%',
  },
});

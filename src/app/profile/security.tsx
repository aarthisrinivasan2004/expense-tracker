import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useAuth } from '@/context/AuthContext';
import { usePreferences } from '@/context/PreferencesContext';

export default function SecurityPrivacyScreen() {
  const router = useRouter();
  const { signOut, deleteAccount } = useAuth();
  const { preferences, colors, updatePreferences, resetPreferences } =
    usePreferences();

  const [biometricSupported, setBiometricSupported] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function checkBiometrics() {
      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();
        if (mounted) {
          setBiometricSupported(hasHardware && isEnrolled);
        }
      } catch {
        if (mounted) setBiometricSupported(false);
      }
    }
    checkBiometrics();
    return () => {
      mounted = false;
    };
  }, []);

  const handleToggleBiometric = async (nextVal: boolean) => {
    if (!nextVal) {
      await updatePreferences({ biometricEnabled: false });
      return;
    }

    if (!biometricSupported) {
      Alert.alert(
        'Biometrics Unavailable',
        'Biometric authentication is not configured or supported on this device. Password login remains active.'
      );
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Confirm biometrics to enable app lock',
      fallbackLabel: 'Use Passcode',
    });

    if (result.success) {
      await updatePreferences({ biometricEnabled: true });
    } else {
      Alert.alert(
        'Verification Cancelled',
        'Biometric lock was not enabled.'
      );
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Local Account',
      'This will permanently remove your local Spendly account and saved preferences from this device. (No remote server account exists in this offline version.)',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: async () => {
            await deleteAccount();
            await resetPreferences();
            router.replace('/(auth)/welcome');
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/welcome');
        },
      },
    ]);
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Security & Privacy
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Manage password, biometrics, and your local data.
        </Text>
      </View>

      <View style={styles.sections}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <View style={styles.row}>
            <View
              style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
              <Ionicons
                name="finger-print-outline"
                size={20}
                color={SpendlyColors.primary}
              />
            </View>
            <View style={styles.body}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>
                Biometric Authentication
              </Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                {biometricSupported
                  ? 'Use fingerprint or face unlock'
                  : 'Not available or not enrolled on this device'}
              </Text>
            </View>
            <Switch
              value={preferences.biometricEnabled}
              onValueChange={handleToggleBiometric}
              trackColor={{
                false: colors.border,
                true: SpendlyColors.primaryLight,
              }}
              thumbColor={
                preferences.biometricEnabled
                  ? SpendlyColors.primary
                  : SpendlyColors.white
              }
            />
          </View>

          <Pressable
            onPress={() => router.push('/profile/change-password')}
            style={[
              styles.row,
              {
                borderTopWidth: 1,
                borderTopColor: colors.background,
              },
            ]}>
            <View
              style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
              <Ionicons
                name="key-outline"
                size={20}
                color={SpendlyColors.primary}
              />
            </View>
            <View style={styles.body}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>
                Change Password
              </Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                Update your login password
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={17}
              color={colors.textMuted}
            />
          </Pressable>

          <Pressable
            onPress={() => router.push('/data-management')}
            style={[
              styles.row,
              {
                borderTopWidth: 1,
                borderTopColor: colors.background,
              },
            ]}>
            <View
              style={[styles.iconBox, { backgroundColor: colors.incomeSoft }]}>
              <Ionicons
                name="download-outline"
                size={20}
                color={SpendlyColors.income}
              />
            </View>
            <View style={styles.body}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>
                Data Management & Export
              </Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                Backup, restore, export & import financial data
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={17}
              color={colors.textMuted}
            />
          </Pressable>
        </View>

        <View
          style={[
            styles.infoBox,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <Text style={[styles.infoTitle, { color: colors.text }]}>
            Privacy Information
          </Text>
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Your transactions, budgets, and preferences are currently stored locally on your device using AsyncStorage. No financial data is transmitted to external servers.
          </Text>
        </View>

        <View style={styles.dangerActions}>
          <Pressable
            onPress={handleLogout}
            style={[
              styles.dangerBtn,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}>
            <Ionicons
              name="log-out-outline"
              size={18}
              color={colors.text}
            />
            <Text style={[styles.logoutText, { color: colors.text }]}>
              Log Out
            </Text>
          </Pressable>

          <Pressable
            onPress={handleDeleteAccount}
            style={[
              styles.dangerBtn,
              {
                backgroundColor: colors.errorSoft,
                borderColor: colors.errorSoft,
              },
            ]}>
            <Ionicons
              name="trash-outline"
              size={18}
              color={SpendlyColors.error}
            />
            <Text style={styles.deleteText}>Delete Local Account</Text>
          </Pressable>
        </View>
      </View>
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
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 14.5,
  },
  sections: {
    gap: SpendlySpacing.lg,
  },
  card: {
    borderRadius: SpendlyRadius.xl,
    paddingHorizontal: SpendlySpacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SpendlySpacing.md,
    gap: SpendlySpacing.md,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14.5,
  },
  rowSub: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
  },
  infoBox: {
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: 6,
  },
  infoTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 15,
  },
  infoText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  dangerActions: {
    gap: SpendlySpacing.md,
  },
  dangerBtn: {
    minHeight: 50,
    borderRadius: SpendlyRadius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpendlySpacing.sm,
  },
  logoutText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14.5,
  },
  deleteText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14.5,
    color: SpendlyColors.error,
  },
});

import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { AuthTextInput } from '@/components/auth/AuthTextInput';
import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useAuth } from '@/context/AuthContext';
import { usePreferences } from '@/context/PreferencesContext';
import { validatePassword } from '@/utils/validation';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { changePassword } = useAuth();
  const { colors } = usePreferences();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    current?: string;
    next?: string;
    confirm?: string;
  }>({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setFormError('');
    const nextErrors: { current?: string; next?: string; confirm?: string } =
      {};

    if (!currentPassword) {
      nextErrors.current = 'Current password is required.';
    }
    const pwdErr = validatePassword(newPassword);
    if (pwdErr) nextErrors.next = pwdErr;

    if (!confirmPassword) {
      nextErrors.confirm = 'Please confirm your new password.';
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirm = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      if (!res.success) {
        setFormError(res.error ?? 'Could not change password.');
        return;
      }

      Alert.alert('Password Updated', 'Your password has been changed.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Change Password
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Choose a strong password with at least 8 characters, letters, and numbers.
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card },
          SpendlyShadows.card,
        ]}>
        {formError ? (
          <View
            style={[styles.bannerError, { backgroundColor: colors.errorSoft }]}>
            <Text style={styles.bannerErrorText}>{formError}</Text>
          </View>
        ) : null}

        <AuthTextInput
          label="Current Password"
          icon="lock-closed-outline"
          placeholder="Enter current password"
          value={currentPassword}
          onChangeText={(t) => {
            setCurrentPassword(t);
            if (errors.current) setErrors((p) => ({ ...p, current: undefined }));
          }}
          isPassword
          error={errors.current}
        />

        <AuthTextInput
          label="New Password"
          icon="shield-outline"
          placeholder="At least 8 characters"
          value={newPassword}
          onChangeText={(t) => {
            setNewPassword(t);
            if (errors.next) setErrors((p) => ({ ...p, next: undefined }));
          }}
          isPassword
          error={errors.next}
        />

        <AuthTextInput
          label="Confirm New Password"
          icon="shield-checkmark-outline"
          placeholder="Re-enter new password"
          value={confirmPassword}
          onChangeText={(t) => {
            setConfirmPassword(t);
            if (errors.confirm) setErrors((p) => ({ ...p, confirm: undefined }));
          }}
          isPassword
          error={errors.confirm}
        />

        <View style={styles.actions}>
          <PrimaryButton
            title="Update Password"
            onPress={handleSave}
            loading={isSaving}
          />
          <SecondaryButton
            title="Cancel"
            onPress={() => router.back()}
            disabled={isSaving}
          />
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
  card: {
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
  },
  bannerError: {
    padding: SpendlySpacing.md,
    borderRadius: SpendlyRadius.sm,
    marginBottom: SpendlySpacing.lg,
  },
  bannerErrorText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: SpendlyColors.error,
  },
  actions: {
    gap: SpendlySpacing.md,
    marginTop: SpendlySpacing.sm,
  },
});

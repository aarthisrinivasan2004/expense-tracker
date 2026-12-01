import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { AuthTextInput } from '@/components/auth/AuthTextInput';
import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { SpendlyIllustration } from '@/components/auth/SpendlyIllustration';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useAuth } from '@/context/AuthContext';
import { FormErrors } from '@/types/auth';
import {
  ForgotPasswordField,
  validateForgotPasswordForm,
} from '@/utils/validation';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { sendPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<FormErrors<ForgotPasswordField>>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSendReset = async () => {
    setFormError('');
    const validationErrors = validateForgotPasswordForm({ email });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await sendPasswordReset(email);
      if (!result.success) {
        setFormError(result.error ?? 'Failed to send reset link. Please try again.');
        return;
      }
      router.push({
        pathname: '/(auth)/reset-confirmation',
        params: { email: result.data?.email ?? email.trim().toLowerCase() },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenWrapper>
      <View style={styles.illustrationContainer}>
        <SpendlyIllustration variant="forgot-password" size={136} />
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>Forgot Password?</Text>
        <Text style={styles.subtitle}>
          No worries! Enter your registered email address and we&apos;ll send you a link to reset your password.
        </Text>
      </View>

      <View style={styles.card}>
        {formError ? (
          <View style={styles.bannerError}>
            <Ionicons name="alert-circle" size={18} color={SpendlyColors.error} />
            <Text style={styles.bannerErrorText}>{formError}</Text>
          </View>
        ) : null}

        <AuthTextInput
          label="Email Address"
          icon="mail-outline"
          placeholder="you@example.com"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (errors.email) setErrors({});
            if (formError) setFormError('');
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          error={errors.email}
        />

        <PrimaryButton
          title="Send Reset Link"
          onPress={handleSendReset}
          loading={isSubmitting}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Remember your password?</Text>
        <Pressable onPress={() => router.replace('/(auth)/login')} hitSlop={8}>
          <Text style={styles.footerLink}>Sign In</Text>
        </Pressable>
      </View>
    </AuthScreenWrapper>
  );
}

const styles = StyleSheet.create({
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: SpendlySpacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: SpendlySpacing.xl,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 26,
    color: SpendlyColors.text,
    letterSpacing: -0.4,
    marginBottom: SpendlySpacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
  },
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    ...SpendlyShadows.card,
  },
  bannerError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
    backgroundColor: SpendlyColors.errorSoft,
    padding: SpendlySpacing.md,
    borderRadius: SpendlyRadius.sm,
    marginBottom: SpendlySpacing.lg,
  },
  bannerErrorText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: SpendlyColors.error,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: SpendlySpacing.xl,
  },
  footerText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 14,
    color: SpendlyColors.textSecondary,
  },
  footerLink: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14,
    color: SpendlyColors.primary,
  },
});

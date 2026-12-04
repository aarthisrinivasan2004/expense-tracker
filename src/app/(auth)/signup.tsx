import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { AuthTextInput } from '@/components/auth/AuthTextInput';
import { Checkbox } from '@/components/auth/Checkbox';
import { PrimaryButton } from '@/components/auth/PrimaryButton';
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
  getPasswordStrength,
  SignupField,
  validateSignupForm,
} from '@/utils/validation';

export default function SignupScreen() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [errors, setErrors] = useState<FormErrors<SignupField>>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const strength = getPasswordStrength(password);

  const clearFieldError = (field: SignupField) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError('');
  };

  const handleSignup = async () => {
    setFormError('');
    const validationErrors = validateSignupForm({
      fullName,
      email,
      password,
      confirmPassword,
      acceptedTerms,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signUp({ fullName, email, password });
      if (!result.success) {
        setFormError(result.error ?? 'Could not create account. Please try again.');
        return;
      }
      router.replace('/(tabs)');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Join Spendly and start managing your finances effortlessly.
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
          label="Full Name"
          icon="person-outline"
          placeholder="Alex Morgan"
          value={fullName}
          onChangeText={(text) => {
            setFullName(text);
            clearFieldError('fullName');
          }}
          autoCapitalize="words"
          textContentType="name"
          error={errors.fullName}
        />

        <AuthTextInput
          label="Email Address"
          icon="mail-outline"
          placeholder="you@example.com"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            clearFieldError('email');
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          error={errors.email}
        />

        <AuthTextInput
          label="Password"
          icon="lock-closed-outline"
          placeholder="At least 8 characters"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            clearFieldError('password');
          }}
          isPassword
          textContentType="newPassword"
          error={errors.password}
        />

        {strength ? (
          <View style={styles.strengthRow}>
            <View style={styles.strengthBars}>
              {[1, 2, 3].map((step) => {
                const active = strength.score >= step;
                const barColor =
                  strength.score === 1
                    ? SpendlyColors.secondary
                    : strength.score === 2
                      ? SpendlyColors.warning
                      : SpendlyColors.income;
                return (
                  <View
                    key={step}
                    style={[
                      styles.strengthBar,
                      { backgroundColor: active ? barColor : SpendlyColors.border },
                    ]}
                  />
                );
              })}
            </View>
            <Text style={styles.strengthLabel}>{strength.label}</Text>
          </View>
        ) : null}

        <AuthTextInput
          label="Confirm Password"
          icon="shield-checkmark-outline"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChangeText={(text) => {
            setConfirmPassword(text);
            clearFieldError('confirmPassword');
          }}
          isPassword
          textContentType="newPassword"
          error={errors.confirmPassword}
        />

        <View style={styles.termsContainer}>
          <Checkbox
            checked={acceptedTerms}
            onToggle={() => {
              setAcceptedTerms((prev) => !prev);
              clearFieldError('acceptedTerms');
            }}
            error={errors.acceptedTerms}
            label={
              <Text style={styles.termsText}>
                I agree to the{' '}
                <Text style={styles.termsLink}>Terms & Conditions</Text> and{' '}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            }
          />
        </View>

        <PrimaryButton
          title="Create Account"
          onPress={handleSignup}
          loading={isSubmitting}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account?</Text>
        <Pressable onPress={() => router.replace('/(auth)/login')} hitSlop={8}>
          <Text style={styles.footerLink}>Sign In</Text>
        </Pressable>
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
    fontSize: 28,
    color: SpendlyColors.text,
    letterSpacing: -0.4,
    marginBottom: SpendlySpacing.xs,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: SpendlyColors.textSecondary,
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
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
    marginTop: -SpendlySpacing.sm,
    marginBottom: SpendlySpacing.lg,
  },
  strengthBars: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthLabel: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  termsContainer: {
    marginBottom: SpendlySpacing.xl,
  },
  termsText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: SpendlyColors.textSecondary,
  },
  termsLink: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.primary,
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

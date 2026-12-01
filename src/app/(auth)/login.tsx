import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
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
import { LoginField, validateLoginForm } from '@/utils/validation';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, rememberedEmail } = useAuth();

  const [email, setEmail] = useState(rememberedEmail);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(Boolean(rememberedEmail));

  const [errors, setErrors] = useState<FormErrors<LoginField>>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (rememberedEmail && !email) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, [rememberedEmail, email]);

  const clearFieldError = (field: LoginField) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError('');
  };

  const handleLogin = async () => {
    setFormError('');
    const validationErrors = validateLoginForm({ email, password });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signIn({ email, password, rememberMe });
      if (!result.success) {
        setFormError(result.error ?? 'Unable to sign in. Please try again.');
        return;
      }
      router.replace('/(tabs)');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('demo@spendly.app');
    setPassword('Spendly123');
    setErrors({});
    setFormError('');
  };

  return (
    <AuthScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>
          Sign in to continue tracking your spending and budgets.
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
          placeholder="Enter your password"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            clearFieldError('password');
          }}
          isPassword
          textContentType="password"
          error={errors.password}
        />

        <View style={styles.optionsRow}>
          <View style={styles.rememberWrapper}>
            <Checkbox
              checked={rememberMe}
              onToggle={() => setRememberMe((prev) => !prev)}
              label="Remember me"
            />
          </View>
          <Pressable
            onPress={() => router.push('/(auth)/forgot-password')}
            hitSlop={8}>
            <Text style={styles.forgotLink}>Forgot Password?</Text>
          </Pressable>
        </View>

        <PrimaryButton
          title="Sign In"
          onPress={handleLogin}
          loading={isSubmitting}
        />
      </View>

      <View style={styles.demoCard}>
        <View style={styles.demoInfo}>
          <Text style={styles.demoTitle}>Demo Account</Text>
          <Text style={styles.demoText}>demo@spendly.app • Spendly123</Text>
        </View>
        <Pressable
          onPress={fillDemoCredentials}
          style={({ pressed }) => [styles.demoButton, pressed && styles.demoButtonPressed]}>
          <Text style={styles.demoButtonText}>Use Demo</Text>
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don&apos;t have an account?</Text>
        <Pressable onPress={() => router.replace('/(auth)/signup')} hitSlop={8}>
          <Text style={styles.footerLink}>Sign Up</Text>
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
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpendlySpacing.xl,
    gap: SpendlySpacing.sm,
  },
  rememberWrapper: {
    flex: 1,
  },
  forgotLink: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.primary,
  },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: SpendlyColors.primarySoft,
    borderRadius: SpendlyRadius.lg,
    paddingHorizontal: SpendlySpacing.lg,
    paddingVertical: SpendlySpacing.md,
    marginTop: SpendlySpacing.lg,
    gap: SpendlySpacing.md,
  },
  demoInfo: {
    flex: 1,
  },
  demoTitle: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
    color: SpendlyColors.primaryDark,
  },
  demoText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
    marginTop: 2,
  },
  demoButton: {
    backgroundColor: SpendlyColors.card,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: SpendlyRadius.sm,
  },
  demoButtonPressed: {
    opacity: 0.75,
  },
  demoButtonText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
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

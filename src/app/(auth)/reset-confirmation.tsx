import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { useAuth } from '@/context/AuthContext';

export default function ResetConfirmationScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();
  const { sendPasswordReset } = useAuth();

  const [isResending, setIsResending] = useState(false);
  const [resentMessage, setResentMessage] = useState('');

  const targetEmail = typeof email === 'string' && email.length > 0 ? email : 'your email';

  const handleResend = async () => {
    if (!email || isResending) return;
    setIsResending(true);
    setResentMessage('');
    try {
      await sendPasswordReset(email);
      setResentMessage('A new reset link has been sent.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthScreenWrapper showBackButton={false}>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.illustrationWrapper}>
            <SpendlyIllustration variant="reset-success" size={144} />
          </View>

          <Text style={styles.title}>Check Your Email</Text>
          <Text style={styles.subtitle}>
            We&apos;ve sent a password reset link to{' '}
            <Text style={styles.emailHighlight}>{targetEmail}</Text>.
          </Text>

          <View style={styles.tipBox}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color={SpendlyColors.primary}
            />
            <Text style={styles.tipText}>
              Didn&apos;t receive the email? Check your spam folder or request another link below.
            </Text>
          </View>

          {resentMessage ? (
            <View style={styles.successBanner}>
              <Ionicons name="checkmark-circle" size={16} color={SpendlyColors.income} />
              <Text style={styles.successBannerText}>{resentMessage}</Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            <PrimaryButton
              title="Back to Sign In"
              onPress={() => router.replace('/(auth)/login')}
            />
            {email ? (
              <SecondaryButton
                title={isResending ? 'Resending...' : 'Resend Reset Link'}
                onPress={handleResend}
                disabled={isResending}
              />
            ) : null}
          </View>
        </View>
      </View>
    </AuthScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: SpendlySpacing.xl,
  },
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    alignItems: 'center',
    ...SpendlyShadows.card,
  },
  illustrationWrapper: {
    marginBottom: SpendlySpacing.lg,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 26,
    color: SpendlyColors.text,
    letterSpacing: -0.4,
    textAlign: 'center',
    marginBottom: SpendlySpacing.sm,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
    marginBottom: SpendlySpacing.lg,
  },
  emailHighlight: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.text,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SpendlySpacing.sm,
    backgroundColor: SpendlyColors.primarySoft,
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
    marginBottom: SpendlySpacing.lg,
    width: '100%',
  },
  tipText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: SpendlyColors.textSecondary,
    flex: 1,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SpendlyColors.incomeSoft,
    paddingHorizontal: SpendlySpacing.md,
    paddingVertical: SpendlySpacing.sm,
    borderRadius: SpendlyRadius.sm,
    marginBottom: SpendlySpacing.md,
    width: '100%',
  },
  successBannerText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: SpendlyColors.income,
  },
  actions: {
    width: '100%',
    gap: SpendlySpacing.md,
    marginTop: SpendlySpacing.xs,
  },
});

import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { usePreferences } from '@/context/PreferencesContext';

const FAQS = [
  {
    q: 'How do I add an income or expense?',
    a: 'Use the Quick Actions on the Home Dashboard, or open the Income / History tabs to add and manage transactions.',
  },
  {
    q: 'Does changing currency convert my amounts?',
    a: 'No. Changing currency updates the displayed currency symbol and number format without modifying your stored transaction amounts.',
  },
  {
    q: 'Where is my data stored?',
    a: 'All transactions, budgets, and preferences are currently stored locally on your device.',
  },
];

export default function HelpSupportScreen() {
  const router = useRouter();
  const { colors } = usePreferences();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  const showPlaceholderNotice = (title: string) => {
    Alert.alert(
      title,
      `Official ${title} content should be added here before publishing Spendly to the app stores.`
    );
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Help & Support
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          FAQs, app info, and legal placeholders.
        </Text>
      </View>

      <View style={styles.sections}>
        {/* FAQs */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Frequently Asked Questions
          </Text>
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <Pressable
                key={item.q}
                onPress={() => setOpenIndex(isOpen ? null : idx)}
                style={[
                  styles.faqItem,
                  idx < FAQS.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.background,
                  },
                ]}>
                <View style={styles.faqHeader}>
                  <Text style={[styles.faqQ, { color: colors.text }]}>
                    {item.q}
                  </Text>
                  <Ionicons
                    name={isOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={colors.textSecondary}
                  />
                </View>
                {isOpen ? (
                  <Text
                    style={[styles.faqA, { color: colors.textSecondary }]}>
                    {item.a}
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {/* Links */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <Pressable
            onPress={() => showPlaceholderNotice('Contact Support')}
            style={[
              styles.linkRow,
              {
                borderBottomWidth: 1,
                borderBottomColor: colors.background,
              },
            ]}>
            <Ionicons
              name="mail-outline"
              size={19}
              color={SpendlyColors.primary}
            />
            <Text style={[styles.linkTitle, { color: colors.text }]}>
              Contact Support (Official Channel Needed)
            </Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={colors.textMuted}
            />
          </Pressable>

          <Pressable
            onPress={() => showPlaceholderNotice('Privacy Policy')}
            style={[
              styles.linkRow,
              {
                borderBottomWidth: 1,
                borderBottomColor: colors.background,
              },
            ]}>
            <Ionicons
              name="document-text-outline"
              size={19}
              color={SpendlyColors.primary}
            />
            <Text style={[styles.linkTitle, { color: colors.text }]}>
              Privacy Policy (Official Policy Needed)
            </Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={colors.textMuted}
            />
          </Pressable>

          <Pressable
            onPress={() => showPlaceholderNotice('Terms & Conditions')}
            style={styles.linkRow}>
            <Ionicons
              name="shield-outline"
              size={19}
              color={SpendlyColors.primary}
            />
            <Text style={[styles.linkTitle, { color: colors.text }]}>
              Terms & Conditions (Official Terms Needed)
            </Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={colors.textMuted}
            />
          </Pressable>
        </View>

        {/* About Spendly */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            About Spendly
          </Text>
          <Text style={[styles.aboutText, { color: colors.textSecondary }]}>
            Spendly is a personal expense tracker built with React Native, Expo, and TypeScript to help you track income, expenses, budgets, and financial reports.
          </Text>
          <Text style={[styles.versionText, { color: colors.textMuted }]}>
            App Version: {appVersion}
          </Text>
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
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.sm,
  },
  cardTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
    marginBottom: 4,
  },
  faqItem: {
    paddingVertical: SpendlySpacing.sm,
    gap: 6,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  faqQ: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
    flex: 1,
  },
  faqA: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.md,
    paddingVertical: SpendlySpacing.md,
  },
  linkTitle: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13.5,
    flex: 1,
  },
  aboutText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  versionText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12.5,
    marginTop: 4,
  },
});

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { usePreferences } from '@/context/PreferencesContext';
import { CURRENCY_CONFIGS } from '@/services/preferencesService';
import {
  CurrencyCode,
  DateFormatOption,
  FirstDayOfWeek,
  LanguageOption,
  NumberFormatOption,
  ThemeMode,
} from '@/types/preferences';

const THEME_OPTIONS: { key: ThemeMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'light', label: 'Light', icon: 'sunny-outline' },
  { key: 'dark', label: 'Dark', icon: 'moon-outline' },
  { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
];

const CURRENCY_LIST: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP', 'SGD'];
const DATE_FORMATS: DateFormatOption[] = [
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'YYYY-MM-DD',
];
const WEEK_STARTS: { key: FirstDayOfWeek; label: string }[] = [
  { key: 'monday', label: 'Monday' },
  { key: 'sunday', label: 'Sunday' },
];
const LANGUAGES: LanguageOption[] = ['English', 'Hindi', 'Tamil'];
const NUMBER_FORMATS: { key: NumberFormatOption; label: string }[] = [
  { key: 'indian', label: 'Indian (1,00,000)' },
  { key: 'international', label: 'International (100,000)' },
];

export default function AppPreferencesScreen() {
  const router = useRouter();
  const { preferences, colors, updatePreferences } = usePreferences();

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          App Preferences
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Customize appearance, currency symbol, and regional formatting.
        </Text>
      </View>

      <View style={styles.sections}>
        {/* Theme */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Theme</Text>
          <View style={styles.rowWrap}>
            {THEME_OPTIONS.map((t) => {
              const active = preferences.themeMode === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => updatePreferences({ themeMode: t.key })}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active
                        ? SpendlyColors.primary
                        : colors.background,
                      borderColor: active
                        ? SpendlyColors.primary
                        : colors.border,
                    },
                  ]}>
                  <Ionicons
                    name={t.icon}
                    size={15}
                    color={active ? SpendlyColors.white : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.pillText,
                      { color: active ? SpendlyColors.white : colors.text },
                    ]}>
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Currency */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Currency Display
          </Text>
          <Text style={[styles.helperText, { color: colors.textSecondary }]}>
            Updates the currency symbol across Dashboard, Transactions, Budgets, and Analytics without converting stored amounts.
          </Text>
          <View style={styles.rowWrap}>
            {CURRENCY_LIST.map((code) => {
              const cfg = CURRENCY_CONFIGS[code];
              const active = preferences.currency === code;
              return (
                <Pressable
                  key={code}
                  onPress={() => updatePreferences({ currency: code })}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active
                        ? SpendlyColors.primary
                        : colors.background,
                      borderColor: active
                        ? SpendlyColors.primary
                        : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.pillText,
                      { color: active ? SpendlyColors.white : colors.text },
                    ]}>
                    {cfg.code} ({cfg.symbol})
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Date Format */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Date Format
          </Text>
          <View style={styles.rowWrap}>
            {DATE_FORMATS.map((fmt) => {
              const active = preferences.dateFormat === fmt;
              return (
                <Pressable
                  key={fmt}
                  onPress={() => updatePreferences({ dateFormat: fmt })}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active
                        ? SpendlyColors.primary
                        : colors.background,
                      borderColor: active
                        ? SpendlyColors.primary
                        : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.pillText,
                      { color: active ? SpendlyColors.white : colors.text },
                    ]}>
                    {fmt}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* First Day of Week */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            First Day of Week
          </Text>
          <View style={styles.rowWrap}>
            {WEEK_STARTS.map((w) => {
              const active = preferences.firstDayOfWeek === w.key;
              return (
                <Pressable
                  key={w.key}
                  onPress={() => updatePreferences({ firstDayOfWeek: w.key })}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active
                        ? SpendlyColors.primary
                        : colors.background,
                      borderColor: active
                        ? SpendlyColors.primary
                        : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.pillText,
                      { color: active ? SpendlyColors.white : colors.text },
                    ]}>
                    {w.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Number Formatting */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Number Formatting
          </Text>
          <View style={styles.rowWrap}>
            {NUMBER_FORMATS.map((nf) => {
              const active = preferences.numberFormat === nf.key;
              return (
                <Pressable
                  key={nf.key}
                  onPress={() => updatePreferences({ numberFormat: nf.key })}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active
                        ? SpendlyColors.primary
                        : colors.background,
                      borderColor: active
                        ? SpendlyColors.primary
                        : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.pillText,
                      { color: active ? SpendlyColors.white : colors.text },
                    ]}>
                    {nf.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Language */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            SpendlyShadows.card,
          ]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Language
          </Text>
          <View style={styles.rowWrap}>
            {LANGUAGES.map((lang) => {
              const active = preferences.language === lang;
              return (
                <Pressable
                  key={lang}
                  onPress={() => updatePreferences({ language: lang })}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active
                        ? SpendlyColors.primary
                        : colors.background,
                      borderColor: active
                        ? SpendlyColors.primary
                        : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.pillText,
                      { color: active ? SpendlyColors.white : colors.text },
                    ]}>
                    {lang}
                  </Text>
                </Pressable>
              );
            })}
          </View>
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
    gap: SpendlySpacing.md,
  },
  cardTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
  },
  helperText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: -4,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: SpendlyRadius.md,
    borderWidth: 1.5,
  },
  pillText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
  },
});

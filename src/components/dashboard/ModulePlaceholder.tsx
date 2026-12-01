import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';

interface ModulePlaceholderProps {
  title: string;
  moduleLabel: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  accentColor?: string;
  accentBg?: string;
}

export function ModulePlaceholder({
  title,
  moduleLabel,
  description,
  icon,
  accentColor = SpendlyColors.primary,
  accentBg = SpendlyColors.primarySoft,
}: ModulePlaceholderProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={[styles.card, SpendlyShadows.card]}>
          <View style={[styles.iconBox, { backgroundColor: accentBg }]}>
            <Ionicons name={icon} size={32} color={accentColor} />
          </View>
          <View style={[styles.badge, { backgroundColor: accentBg }]}>
            <Text style={[styles.badgeText, { color: accentColor }]}>
              {moduleLabel}
            </Text>
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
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
    gap: SpendlySpacing.md,
  },
  iconBox: {
    width: 68,
    height: 68,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: SpendlyRadius.full,
  },
  badgeText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 22,
    color: SpendlyColors.text,
    textAlign: 'center',
  },
  description: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
  },
});

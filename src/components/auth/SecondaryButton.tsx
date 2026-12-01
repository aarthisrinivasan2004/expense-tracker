import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
} from '@/constants/spendlyTheme';

interface SecondaryButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}

export function SecondaryButton({
  title,
  onPress,
  disabled = false,
  style,
}: SecondaryButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}>
      <Text style={styles.title}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: SpendlyRadius.md,
    backgroundColor: SpendlyColors.card,
    borderWidth: 1.5,
    borderColor: SpendlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 16,
    color: SpendlyColors.text,
  },
  pressed: {
    backgroundColor: SpendlyColors.primarySoft,
    borderColor: SpendlyColors.primary,
  },
  disabled: {
    opacity: 0.55,
  },
});

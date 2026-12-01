import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlySpacing,
} from '@/constants/spendlyTheme';

interface AuthTextInputProps extends TextInputProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  error?: string;
  isPassword?: boolean;
}

export function AuthTextInput({
  label,
  icon,
  error,
  isPassword = false,
  style,
  onFocus,
  onBlur,
  ...props
}: AuthTextInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const borderColor = error
    ? SpendlyColors.error
    : isFocused
      ? SpendlyColors.primary
      : SpendlyColors.border;

  const iconColor = error
    ? SpendlyColors.error
    : isFocused
      ? SpendlyColors.primary
      : SpendlyColors.textMuted;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputWrapper,
          { borderColor },
          isFocused && styles.inputWrapperFocused,
          error ? styles.inputWrapperError : null,
        ]}>
        <Ionicons name={icon} size={20} color={iconColor} style={styles.leftIcon} />
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={SpendlyColors.textMuted}
          secureTextEntry={isPassword && !isPasswordVisible}
          autoCapitalize={isPassword ? 'none' : props.autoCapitalize}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          {...props}
        />
        {isPassword && (
          <Pressable
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            style={styles.eyeButton}>
            <Ionicons
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={SpendlyColors.textSecondary}
            />
          </Pressable>
        )}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={14} color={SpendlyColors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SpendlySpacing.lg,
  },
  label: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.text,
    marginBottom: SpendlySpacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.md,
    borderWidth: 1.5,
    paddingHorizontal: SpendlySpacing.md,
    minHeight: 52,
  },
  inputWrapperFocused: {
    backgroundColor: '#FCFCFF',
  },
  inputWrapperError: {
    backgroundColor: '#FFF9F9',
  },
  leftIcon: {
    marginRight: SpendlySpacing.sm,
  },
  input: {
    flex: 1,
    fontFamily: SpendlyFonts.regular,
    fontSize: 15,
    color: SpendlyColors.text,
    paddingVertical: SpendlySpacing.md,
  },
  eyeButton: {
    paddingLeft: SpendlySpacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  errorText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.error,
    flex: 1,
  },
});

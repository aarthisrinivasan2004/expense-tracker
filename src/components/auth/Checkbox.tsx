import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SpendlyColors, SpendlyFonts, SpendlySpacing } from '@/constants/spendlyTheme';

interface CheckboxProps {
  checked: boolean;
  onToggle: () => void;
  label: React.ReactNode;
  error?: string;
}

export function Checkbox({ checked, onToggle, label, error }: CheckboxProps) {
  return (
    <View>
      <Pressable
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        style={styles.row}>
        <View
          style={[
            styles.box,
            checked && styles.boxChecked,
            error && !checked ? styles.boxError : null,
          ]}>
          {checked && <Ionicons name="checkmark" size={14} color={SpendlyColors.white} />}
        </View>
        <View style={styles.labelContainer}>
          {typeof label === 'string' ? <Text style={styles.labelText}>{label}</Text> : label}
        </View>
      </Pressable>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: SpendlyColors.border,
    backgroundColor: SpendlyColors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: {
    backgroundColor: SpendlyColors.primary,
    borderColor: SpendlyColors.primary,
  },
  boxError: {
    borderColor: SpendlyColors.error,
  },
  labelContainer: {
    flex: 1,
  },
  labelText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: SpendlyColors.textSecondary,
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
  },
});

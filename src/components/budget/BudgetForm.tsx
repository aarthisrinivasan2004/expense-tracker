import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import {
  AVAILABLE_ALERT_THRESHOLDS,
  BUDGET_CATEGORIES,
  DEFAULT_ALERT_THRESHOLDS,
} from '@/constants/budgetCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import {
  BudgetFormField,
  getPeriodBounds,
  validateBudgetForm,
} from '@/services/budgetService';
import { FormErrors } from '@/types/auth';
import {
  BudgetFormValues,
  BudgetPayload,
  BudgetPeriodType,
} from '@/types/budget';
import { ExpenseCategory } from '@/types/transaction';

interface BudgetFormProps {
  initialValues?: Partial<BudgetFormValues>;
  submitLabel: string;
  onSubmit: (payload: BudgetPayload) => Promise<void>;
  onCancel: () => void;
}

const PERIOD_TYPES: { key: BudgetPeriodType; label: string }[] = [
  { key: 'monthly', label: 'Monthly' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'custom', label: 'Custom' },
];

export function BudgetForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: BudgetFormProps) {
  const defaultBounds = getPeriodBounds(initialValues?.type ?? 'monthly');

  const [name, setName] = useState(initialValues?.name ?? '');
  const [amount, setAmount] = useState(initialValues?.amount ?? '');
  const [type, setType] = useState<BudgetPeriodType>(
    initialValues?.type ?? 'monthly'
  );
  const [categoryId, setCategoryId] = useState<ExpenseCategory | undefined>(
    initialValues?.categoryId
  );
  const [startDate, setStartDate] = useState(
    initialValues?.startDate ?? defaultBounds.startDate
  );
  const [endDate, setEndDate] = useState(
    initialValues?.endDate ?? defaultBounds.endDate
  );
  const [alertThresholds, setAlertThresholds] = useState<number[]>(
    initialValues?.alertThresholds ?? [...DEFAULT_ALERT_THRESHOLDS]
  );

  const [errors, setErrors] = useState<FormErrors<BudgetFormField>>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearError = (field: BudgetFormField) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError('');
  };

  const handleSelectPeriodType = (nextType: BudgetPeriodType) => {
    setType(nextType);
    if (nextType !== 'custom') {
      const bounds = getPeriodBounds(nextType);
      setStartDate(bounds.startDate);
      setEndDate(bounds.endDate);
      clearError('startDate');
      clearError('endDate');
    }
  };

  const toggleThreshold = (threshold: number) => {
    setAlertThresholds((prev) => {
      if (prev.includes(threshold)) {
        return prev.filter((t) => t !== threshold);
      }
      return [...prev, threshold].sort((a, b) => a - b);
    });
  };

  const handleSave = async () => {
    setFormError('');
    const values: BudgetFormValues = {
      name,
      amount,
      type,
      categoryId,
      startDate,
      endDate,
      alertThresholds,
    };

    const validationErrors = validateBudgetForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const numericAmount = Number(amount.replace(/,/g, '').trim());
    const startIso = new Date(`${startDate.trim()}T00:00:00`).toISOString();
    const endIso = new Date(`${endDate.trim()}T23:59:59`).toISOString();

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        amount: numericAmount,
        type,
        categoryId,
        startDate: startIso,
        endDate: endIso,
        alertThresholds,
      });
    } catch {
      setFormError('Could not save budget. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={[styles.card, SpendlyShadows.card]}>
      {formError ? (
        <View style={styles.bannerError}>
          <Ionicons name="alert-circle" size={18} color={SpendlyColors.error} />
          <Text style={styles.bannerErrorText}>{formError}</Text>
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Budget Name</Text>
        <View
          style={[styles.inputBox, errors.name ? styles.inputBoxError : null]}>
          <Ionicons
            name="wallet-outline"
            size={19}
            color={errors.name ? SpendlyColors.error : SpendlyColors.textMuted}
          />
          <TextInput
            style={styles.input}
            placeholder="e.g. Monthly Food Budget"
            placeholderTextColor={SpendlyColors.textMuted}
            value={name}
            onChangeText={(text) => {
              setName(text);
              clearError('name');
            }}
          />
        </View>
        {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Budget Amount (₹)</Text>
        <View
          style={[
            styles.inputBox,
            errors.amount ? styles.inputBoxError : null,
          ]}>
          <Text style={styles.currencyPrefix}>₹</Text>
          <TextInput
            style={[styles.input, styles.amountInput]}
            placeholder="0"
            placeholderTextColor={SpendlyColors.textMuted}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={(text) => {
              setAmount(text);
              clearError('amount');
            }}
          />
        </View>
        {errors.amount ? (
          <Text style={styles.errorText}>{errors.amount}</Text>
        ) : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Budget Period</Text>
        <View style={styles.segmentRow}>
          {PERIOD_TYPES.map((pt) => {
            const active = pt.key === type;
            return (
              <Pressable
                key={pt.key}
                onPress={() => handleSelectPeriodType(pt.key)}
                style={[styles.segmentPill, active && styles.segmentPillActive]}>
                <Text
                  style={[
                    styles.segmentText,
                    active && styles.segmentTextActive,
                  ]}>
                  {pt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.dateRow}>
        <View style={[styles.fieldGroup, styles.dateCol]}>
          <Text style={styles.label}>Start Date</Text>
          <View
            style={[
              styles.inputBox,
              errors.startDate ? styles.inputBoxError : null,
            ]}>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={SpendlyColors.textMuted}
              value={startDate}
              onChangeText={(text) => {
                setStartDate(text);
                clearError('startDate');
              }}
            />
          </View>
          {errors.startDate ? (
            <Text style={styles.errorText}>{errors.startDate}</Text>
          ) : null}
        </View>

        <View style={[styles.fieldGroup, styles.dateCol]}>
          <Text style={styles.label}>End Date</Text>
          <View
            style={[
              styles.inputBox,
              errors.endDate ? styles.inputBoxError : null,
            ]}>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={SpendlyColors.textMuted}
              value={endDate}
              onChangeText={(text) => {
                setEndDate(text);
                clearError('endDate');
              }}
            />
          </View>
          {errors.endDate ? (
            <Text style={styles.errorText}>{errors.endDate}</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Category Scope</Text>
        <View style={styles.chipsGrid}>
          <Pressable
            onPress={() => setCategoryId(undefined)}
            style={[
              styles.catChip,
              !categoryId && {
                backgroundColor: SpendlyColors.primarySoft,
                borderColor: SpendlyColors.primary,
              },
            ]}>
            <Ionicons
              name="apps-outline"
              size={15}
              color={
                !categoryId
                  ? SpendlyColors.primary
                  : SpendlyColors.textSecondary
              }
            />
            <Text
              style={[
                styles.catChipText,
                !categoryId && {
                  color: SpendlyColors.primary,
                  fontFamily: SpendlyFonts.semiBold,
                },
              ]}>
              Overall Budget
            </Text>
          </Pressable>

          {BUDGET_CATEGORIES.map((cat) => {
            const active = categoryId === cat.value;
            return (
              <Pressable
                key={cat.value}
                onPress={() => setCategoryId(cat.value)}
                style={[
                  styles.catChip,
                  active && {
                    backgroundColor: cat.bg,
                    borderColor: cat.color,
                  },
                ]}>
                <Ionicons
                  name={cat.icon}
                  size={15}
                  color={active ? cat.color : SpendlyColors.textSecondary}
                />
                <Text
                  style={[
                    styles.catChipText,
                    active && {
                      color: cat.color,
                      fontFamily: SpendlyFonts.semiBold,
                    },
                  ]}>
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Alert Thresholds</Text>
        <View style={styles.thresholdRow}>
          {AVAILABLE_ALERT_THRESHOLDS.map((item) => {
            const active = alertThresholds.includes(item.value);
            return (
              <Pressable
                key={item.value}
                onPress={() => toggleThreshold(item.value)}
                style={[
                  styles.thresholdChip,
                  active && styles.thresholdChipActive,
                ]}>
                <Ionicons
                  name={active ? 'notifications' : 'notifications-outline'}
                  size={14}
                  color={
                    active ? SpendlyColors.primary : SpendlyColors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.thresholdText,
                    active && styles.thresholdTextActive,
                  ]}>
                  {item.value}%
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          title={submitLabel}
          onPress={handleSave}
          loading={isSubmitting}
        />
        <SecondaryButton
          title="Cancel"
          onPress={onCancel}
          disabled={isSubmitting}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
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
  fieldGroup: {
    marginBottom: SpendlySpacing.lg,
  },
  label: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.text,
    marginBottom: SpendlySpacing.sm,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    borderWidth: 1.5,
    borderColor: SpendlyColors.border,
    paddingHorizontal: SpendlySpacing.md,
    minHeight: 50,
  },
  inputBoxError: {
    borderColor: SpendlyColors.error,
    backgroundColor: '#FFF9F9',
  },
  input: {
    flex: 1,
    fontFamily: SpendlyFonts.regular,
    fontSize: 15,
    color: SpendlyColors.text,
    paddingVertical: SpendlySpacing.sm,
  },
  currencyPrefix: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 18,
    color: SpendlyColors.primary,
  },
  amountInput: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 18,
  },
  errorText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.error,
    marginTop: 6,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    padding: 4,
    gap: 4,
  },
  segmentPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: SpendlyRadius.sm,
    alignItems: 'center',
  },
  segmentPillActive: {
    backgroundColor: SpendlyColors.primary,
  },
  segmentText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.textSecondary,
  },
  segmentTextActive: {
    color: SpendlyColors.white,
  },
  dateRow: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
  },
  dateCol: {
    flex: 1,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: SpendlyRadius.md,
    backgroundColor: SpendlyColors.background,
    borderWidth: 1.5,
    borderColor: SpendlyColors.border,
  },
  catChipText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
  },
  thresholdRow: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
  },
  thresholdChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    borderRadius: SpendlyRadius.md,
    backgroundColor: SpendlyColors.background,
    borderWidth: 1.5,
    borderColor: SpendlyColors.border,
  },
  thresholdChipActive: {
    backgroundColor: SpendlyColors.primarySoft,
    borderColor: SpendlyColors.primary,
  },
  thresholdText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: SpendlyColors.textSecondary,
  },
  thresholdTextActive: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.primary,
  },
  actions: {
    gap: SpendlySpacing.md,
    marginTop: SpendlySpacing.sm,
  },
});

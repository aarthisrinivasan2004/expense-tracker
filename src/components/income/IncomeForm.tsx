import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import { IncomeCategorySelector } from '@/components/income/IncomeCategorySelector';
import { PAYMENT_METHODS } from '@/constants/incomeCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { IncomeFormField, validateIncomeForm } from '@/services/incomeService';
import { FormErrors } from '@/types/auth';
import { IncomeFormValues, IncomePayload } from '@/types/income';

interface IncomeFormProps {
  initialValues?: Partial<IncomeFormValues>;
  submitLabel: string;
  onSubmit: (payload: IncomePayload) => Promise<void>;
  onCancel: () => void;
}

export function toDateInputString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function IncomeForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: IncomeFormProps) {
  const todayStr = toDateInputString(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = toDateInputString(yesterdayDate);

  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [amount, setAmount] = useState(initialValues?.amount ?? '');
  const [category, setCategory] = useState(initialValues?.category ?? 'Salary');
  const [date, setDate] = useState(initialValues?.date ?? todayStr);
  const [paymentMethod, setPaymentMethod] = useState(
    initialValues?.paymentMethod ?? 'Bank Transfer'
  );
  const [description, setDescription] = useState(initialValues?.description ?? '');

  const [errors, setErrors] = useState<FormErrors<IncomeFormField>>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearError = (field: IncomeFormField) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError('');
  };

  const handleSave = async () => {
    setFormError('');
    const values: IncomeFormValues = {
      title,
      amount,
      category,
      date,
      paymentMethod,
      description,
    };

    const validationErrors = validateIncomeForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const numericAmount = Number(amount.replace(/,/g, '').trim());
    const isoDate = new Date(`${date.trim()}T12:00:00`).toISOString();

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        amount: numericAmount,
        category,
        date: isoDate,
        paymentMethod,
        description: description.trim() || undefined,
      });
    } catch {
      setFormError('Could not save income record. Please try again.');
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
        <Text style={styles.label}>Income Title</Text>
        <View
          style={[
            styles.inputBox,
            errors.title ? styles.inputBoxError : null,
          ]}>
          <Ionicons
            name="create-outline"
            size={19}
            color={errors.title ? SpendlyColors.error : SpendlyColors.textMuted}
          />
          <TextInput
            style={styles.input}
            placeholder="e.g. Monthly Salary, Freelance Project"
            placeholderTextColor={SpendlyColors.textMuted}
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              clearError('title');
            }}
          />
        </View>
        {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Amount (₹)</Text>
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
        {errors.amount ? <Text style={styles.errorText}>{errors.amount}</Text> : null}
      </View>

      <IncomeCategorySelector selected={category} onSelect={setCategory} />

      <View style={styles.fieldGroup}>
        <View style={styles.dateHeaderRow}>
          <Text style={styles.label}>Date</Text>
          <View style={styles.quickDateRow}>
            <Pressable
              onPress={() => {
                setDate(todayStr);
                clearError('date');
              }}
              style={[
                styles.quickDateChip,
                date === todayStr && styles.quickDateChipActive,
              ]}>
              <Text
                style={[
                  styles.quickDateText,
                  date === todayStr && styles.quickDateTextActive,
                ]}>
                Today
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setDate(yesterdayStr);
                clearError('date');
              }}
              style={[
                styles.quickDateChip,
                date === yesterdayStr && styles.quickDateChipActive,
              ]}>
              <Text
                style={[
                  styles.quickDateText,
                  date === yesterdayStr && styles.quickDateTextActive,
                ]}>
                Yesterday
              </Text>
            </Pressable>
          </View>
        </View>
        <View
          style={[
            styles.inputBox,
            errors.date ? styles.inputBoxError : null,
          ]}>
          <Ionicons
            name="calendar-outline"
            size={19}
            color={errors.date ? SpendlyColors.error : SpendlyColors.textMuted}
          />
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={SpendlyColors.textMuted}
            value={date}
            onChangeText={(text) => {
              setDate(text);
              clearError('date');
            }}
          />
        </View>
        {errors.date ? <Text style={styles.errorText}>{errors.date}</Text> : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Payment Method</Text>
        <View style={styles.methodGrid}>
          {PAYMENT_METHODS.map((method) => {
            const active = method.value === paymentMethod;
            return (
              <Pressable
                key={method.value}
                onPress={() => setPaymentMethod(method.value)}
                style={[
                  styles.methodChip,
                  active && styles.methodChipActive,
                ]}>
                <Ionicons
                  name={method.icon}
                  size={15}
                  color={
                    active ? SpendlyColors.primary : SpendlyColors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.methodText,
                    active && styles.methodTextActive,
                  ]}>
                  {method.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Description / Notes (Optional)</Text>
        <View style={[styles.inputBox, styles.notesBox]}>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="Add any extra details..."
            placeholderTextColor={SpendlyColors.textMuted}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            value={description}
            onChangeText={setDescription}
          />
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
    color: SpendlyColors.income,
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
  dateHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpendlySpacing.sm,
  },
  quickDateRow: {
    flexDirection: 'row',
    gap: 6,
  },
  quickDateChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SpendlyRadius.full,
    backgroundColor: SpendlyColors.background,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  quickDateChipActive: {
    backgroundColor: SpendlyColors.primarySoft,
    borderColor: SpendlyColors.primary,
  },
  quickDateText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 11.5,
    color: SpendlyColors.textSecondary,
  },
  quickDateTextActive: {
    color: SpendlyColors.primary,
    fontFamily: SpendlyFonts.semiBold,
  },
  methodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
  },
  methodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: SpendlyRadius.md,
    backgroundColor: SpendlyColors.background,
    borderWidth: 1.5,
    borderColor: SpendlyColors.border,
  },
  methodChipActive: {
    backgroundColor: SpendlyColors.primarySoft,
    borderColor: SpendlyColors.primary,
  },
  methodText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
  },
  methodTextActive: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.primary,
  },
  notesBox: {
    minHeight: 92,
    alignItems: 'flex-start',
    paddingTop: SpendlySpacing.sm,
  },
  notesInput: {
    minHeight: 74,
  },
  actions: {
    gap: SpendlySpacing.md,
    marginTop: SpendlySpacing.sm,
  },
});

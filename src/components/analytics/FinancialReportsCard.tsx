import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { generateFinancialReport } from '@/services/analyticsService';
import {
  exportReportAsCSV,
  exportReportAsPDF,
} from '@/services/reportExportService';
import { formatINR } from '@/services/transactionService';
import { ReportPeriodType } from '@/types/analytics';
import { BudgetRecord } from '@/types/budget';
import { Transaction } from '@/types/transaction';

interface FinancialReportsCardProps {
  transactions: Transaction[];
  budgets: BudgetRecord[];
}

const REPORT_PERIODS: { key: ReportPeriodType; label: string }[] = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' },
  { key: 'custom', label: 'Custom' },
];

export function FinancialReportsCard({
  transactions,
  budgets,
}: FinancialReportsCardProps) {
  const [periodType, setPeriodType] = useState<ReportPeriodType>('monthly');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [exportingType, setExportingType] = useState<'pdf' | 'csv' | null>(null);

  const report = useMemo(
    () =>
      generateFinancialReport(
        transactions,
        budgets,
        periodType,
        customStart,
        customEnd
      ),
    [transactions, budgets, periodType, customStart, customEnd]
  );

  const handleExportPdf = async () => {
    setExportingType('pdf');
    try {
      await exportReportAsPDF(report);
    } catch {
      Alert.alert('Export Failed', 'Could not generate or share PDF report.');
    } finally {
      setExportingType(null);
    }
  };

  const handleExportCsv = async () => {
    setExportingType('csv');
    try {
      await exportReportAsCSV(report);
    } catch {
      Alert.alert('Export Failed', 'Could not generate or share CSV report.');
    } finally {
      setExportingType(null);
    }
  };

  return (
    <View style={[styles.card, SpendlyShadows.card]}>
      <Text style={styles.title}>Financial Reports</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.periodRow}>
        {REPORT_PERIODS.map((p) => {
          const active = p.key === periodType;
          return (
            <Pressable
              key={p.key}
              onPress={() => setPeriodType(p.key)}
              style={[styles.periodChip, active && styles.periodChipActive]}>
              <Text
                style={[
                  styles.periodText,
                  active && styles.periodTextActive,
                ]}>
                {p.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {periodType === 'custom' ? (
        <View style={styles.customRow}>
          <TextInput
            style={styles.customInput}
            placeholder="From YYYY-MM-DD"
            placeholderTextColor={SpendlyColors.textMuted}
            value={customStart}
            onChangeText={setCustomStart}
          />
          <TextInput
            style={styles.customInput}
            placeholder="To YYYY-MM-DD"
            placeholderTextColor={SpendlyColors.textMuted}
            value={customEnd}
            onChangeText={setCustomEnd}
          />
        </View>
      ) : null}

      <View style={styles.previewBox}>
        <Text style={styles.reportTitle}>{report.title}</Text>
        <Text style={styles.reportPeriod}>{report.dateRangeLabel}</Text>

        <View style={styles.previewGrid}>
          <View style={styles.previewItem}>
            <Text style={styles.pLabel}>Income</Text>
            <Text style={[styles.pVal, { color: SpendlyColors.income }]}>
              {formatINR(report.summary.totalIncome)}
            </Text>
          </View>
          <View style={styles.previewItem}>
            <Text style={styles.pLabel}>Expenses</Text>
            <Text style={[styles.pVal, { color: SpendlyColors.secondary }]}>
              {formatINR(report.summary.totalExpenses)}
            </Text>
          </View>
          <View style={styles.previewItem}>
            <Text style={styles.pLabel}>Net Savings</Text>
            <Text style={[styles.pVal, { color: SpendlyColors.primary }]}>
              {formatINR(report.summary.netSavings)}
            </Text>
          </View>
          <View style={styles.previewItem}>
            <Text style={styles.pLabel}>Transactions</Text>
            <Text style={styles.pVal}>{report.summary.transactionCount}</Text>
          </View>
        </View>

        <Text style={styles.budgetLine}>
          Savings Rate: {report.summary.savingsRate}% • Budget Used:{' '}
          {report.budgetSummary.usagePercent}%
        </Text>
      </View>

      <View style={styles.exportRow}>
        <Pressable
          onPress={handleExportPdf}
          disabled={exportingType !== null}
          style={({ pressed }) => [
            styles.exportBtn,
            styles.pdfBtn,
            pressed && styles.pressed,
          ]}>
          {exportingType === 'pdf' ? (
            <ActivityIndicator size="small" color={SpendlyColors.white} />
          ) : (
            <>
              <Ionicons
                name="document-text-outline"
                size={18}
                color={SpendlyColors.white}
              />
              <Text style={styles.pdfBtnText}>Export PDF</Text>
            </>
          )}
        </Pressable>

        <Pressable
          onPress={handleExportCsv}
          disabled={exportingType !== null}
          style={({ pressed }) => [
            styles.exportBtn,
            styles.csvBtn,
            pressed && styles.pressed,
          ]}>
          {exportingType === 'csv' ? (
            <ActivityIndicator size="small" color={SpendlyColors.primary} />
          ) : (
            <>
              <Ionicons
                name="download-outline"
                size={18}
                color={SpendlyColors.primary}
              />
              <Text style={styles.csvBtnText}>Export CSV</Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.md,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
  },
  periodRow: {
    gap: 6,
  },
  periodChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: SpendlyRadius.full,
    backgroundColor: SpendlyColors.background,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  periodChipActive: {
    backgroundColor: SpendlyColors.primary,
    borderColor: SpendlyColors.primary,
  },
  periodText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
  },
  periodTextActive: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.white,
  },
  customRow: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
  },
  customInput: {
    flex: 1,
    backgroundColor: SpendlyColors.background,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
    borderRadius: SpendlyRadius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontFamily: SpendlyFonts.regular,
    fontSize: 12.5,
    color: SpendlyColors.text,
  },
  previewBox: {
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.lg,
    padding: SpendlySpacing.lg,
    gap: SpendlySpacing.sm,
  },
  reportTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 15,
    color: SpendlyColors.text,
  },
  reportPeriod: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  previewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
    marginTop: 4,
  },
  previewItem: {
    width: '48%',
    gap: 2,
  },
  pLabel: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
    color: SpendlyColors.textSecondary,
  },
  pVal: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 14,
    color: SpendlyColors.text,
  },
  budgetLine: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.primary,
    marginTop: 4,
  },
  exportRow: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
  },
  exportBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: SpendlyRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  pdfBtn: {
    backgroundColor: SpendlyColors.primary,
  },
  csvBtn: {
    backgroundColor: SpendlyColors.primarySoft,
  },
  pdfBtnText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14,
    color: SpendlyColors.white,
  },
  csvBtnText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14,
    color: SpendlyColors.primary,
  },
  pressed: {
    opacity: 0.82,
  },
});

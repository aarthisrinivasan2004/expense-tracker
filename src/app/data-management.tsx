import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useAuth } from '@/context/AuthContext';
import { useBudgets } from '@/context/BudgetContext';
import { useNotifications } from '@/context/NotificationContext';
import { usePreferences } from '@/context/PreferencesContext';
import { useTransactions } from '@/context/TransactionContext';
import { dataManagementService } from '@/services/dataManagementService';
import { notificationService } from '@/services/notificationService';
import {
  ExportFormat,
  ExportScope,
  ImportPreviewResult,
  LastBackupMeta,
  SpendlyBackupPayload,
} from '@/types/dataManagement';

const EXPORT_SCOPES: { key: ExportScope; label: string }[] = [
  { key: 'all_transactions', label: 'All Transactions' },
  { key: 'income_only', label: 'Income Only' },
  { key: 'expenses_only', label: 'Expenses Only' },
  { key: 'budgets', label: 'Budgets' },
  { key: 'monthly_summary', label: 'Monthly Summary' },
  { key: 'complete', label: 'Complete Data' },
];

const EXPORT_FORMATS: { key: ExportFormat; label: string }[] = [
  { key: 'csv', label: 'CSV' },
  { key: 'json', label: 'JSON' },
  { key: 'pdf', label: 'PDF' },
];

function formatBytes(bytes: number | null): string {
  if (bytes === null) return 'Unavailable';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export default function DataManagementScreen() {
  const router = useRouter();
  const { user, updateProfile } = useAuth();
  const {
    transactions,
    incomes,
    expenses,
    replaceAllTransactions,
    importTransactions,
  } = useTransactions();
  const { budgets, replaceAllBudgets } = useBudgets();
  const { notifications, refreshNotifications, clearAllNotifications } =
    useNotifications();
  const { preferences, colors, updatePreferences, resetPreferences } =
    usePreferences();

  const [lastBackup, setLastBackup] = useState<LastBackupMeta | null>(null);
  const [storageBytes, setStorageBytes] = useState<number | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const [exportScope, setExportScope] =
    useState<ExportScope>('all_transactions');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv');

  const [restorePreview, setRestorePreview] = useState<{
    fileName: string;
    backup: SpendlyBackupPayload;
  } | null>(null);

  const [importPreview, setImportPreview] =
    useState<ImportPreviewResult | null>(null);

  const refreshStorageStats = useCallback(async () => {
    const [meta, bytes] = await Promise.all([
      dataManagementService.getLastBackupMeta(),
      dataManagementService.measureStorageBytes(),
    ]);
    setLastBackup(meta);
    setStorageBytes(bytes);
  }, []);

  useEffect(() => {
    refreshStorageStats();
  }, [refreshStorageStats, transactions.length, budgets.length, notifications.length]);

  const handleCreateBackup = async () => {
    setBusyAction('backup');
    try {
      const meta = await dataManagementService.createAndShareBackup({
        user,
        preferences,
        transactions,
        budgets,
        notifications,
      });
      setLastBackup(meta);
      await refreshStorageStats();
      Alert.alert(
        'Backup Created',
        `Backup "${meta.fileName}" created with ${meta.transactionCount} transactions and ${meta.budgetCount} budgets.`
      );
    } catch {
      Alert.alert('Backup Failed', 'Could not create or share backup file.');
    } finally {
      setBusyAction(null);
    }
  };

  const handlePickRestoreFile = async () => {
    setBusyAction('restore_pick');
    try {
      const picked = await dataManagementService.pickAndValidateBackup();
      if (picked) {
        setRestorePreview(picked);
      }
    } catch (err) {
      Alert.alert(
        'Invalid Backup File',
        err instanceof Error ? err.message : 'Could not validate backup file.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmRestore = () => {
    if (!restorePreview) return;
    Alert.alert(
      'Restore Backup?',
      'Restoring this backup will replace your current local transactions, budgets, preferences, and notification history. Create a backup of your current data first if needed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore Now',
          style: 'destructive',
          onPress: async () => {
            setBusyAction('restore_apply');
            try {
              const { backup } = restorePreview;
              await replaceAllTransactions(backup.transactions);
              await replaceAllBudgets(backup.budgets);
              await notificationService.replaceAllNotifications(
                backup.notifications
              );
              await refreshNotifications();
              if (backup.preferences) {
                await updatePreferences(backup.preferences);
              }
              if (backup.profile && user) {
                await updateProfile({
                  fullName: backup.profile.fullName,
                  email: backup.profile.email,
                  phone: backup.profile.phone,
                  dateOfBirth: backup.profile.dateOfBirth,
                  gender: backup.profile.gender,
                  occupation: backup.profile.occupation,
                });
              }
              setRestorePreview(null);
              await refreshStorageStats();
              Alert.alert(
                'Restore Complete',
                `Restored ${backup.transactions.length} transactions and ${backup.budgets.length} budgets.`
              );
            } catch {
              Alert.alert(
                'Restore Failed',
                'An error occurred while restoring data.'
              );
            } finally {
              setBusyAction(null);
            }
          },
        },
      ]
    );
  };

  const handleExport = async () => {
    setBusyAction('export');
    try {
      await dataManagementService.exportScopedData({
        scope: exportScope,
        format: exportFormat,
        transactions,
        budgets,
        preferences,
      });
    } catch {
      Alert.alert('Export Failed', 'Could not export the selected data.');
    } finally {
      setBusyAction(null);
    }
  };

  const handlePickImportFile = async () => {
    setBusyAction('import_pick');
    try {
      const preview = await dataManagementService.pickAndParseImportFile(
        transactions
      );
      if (preview) {
        setImportPreview(preview);
      }
    } catch (err) {
      Alert.alert(
        'Import Error',
        err instanceof Error ? err.message : 'Could not read import file.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmImport = async () => {
    if (!importPreview || importPreview.validNew.length === 0) return;
    setBusyAction('import_apply');
    try {
      await importTransactions(importPreview.validNew);
      const count = importPreview.validNew.length;
      setImportPreview(null);
      await refreshStorageStats();
      Alert.alert(
        'Import Successful',
        `Imported ${count} new transaction${count === 1 ? '' : 's'}. Dashboard, Budgets, and Analytics have been updated.`
      );
    } catch {
      Alert.alert('Import Failed', 'Could not save imported transactions.');
    } finally {
      setBusyAction(null);
    }
  };

  const confirmClear = (
    title: string,
    message: string,
    action: () => Promise<void>
  ) => {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          setBusyAction('clear');
          try {
            await action();
            await refreshStorageStats();
          } finally {
            setBusyAction(null);
          }
        },
      },
    ]);
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Clear All Local App Data?',
      'This will permanently delete all local transactions, budgets, notification history, and reset preferences on this device. Your account will stay signed in.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Final Confirmation',
              'Are you completely sure? This action cannot be undone unless you saved a backup.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete All Local Data',
                  style: 'destructive',
                  onPress: async () => {
                    setBusyAction('clear_all');
                    try {
                      await replaceAllTransactions([]);
                      await replaceAllBudgets([]);
                      await clearAllNotifications();
                      await resetPreferences();
                      await refreshStorageStats();
                      Alert.alert(
                        'Local Data Cleared',
                        'All local transactions, budgets, notifications, and preferences have been cleared.'
                      );
                    } finally {
                      setBusyAction(null);
                    }
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => router.back()}
              style={[
                styles.backBtn,
                { backgroundColor: colors.card, borderColor: colors.border },
                SpendlyShadows.card,
              ]}>
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </Pressable>
            <View>
              <Text style={[styles.title, { color: colors.text }]}>
                Data Management
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Backup, restore, export & import
              </Text>
            </View>
          </View>

          {/* Storage Information */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card },
              SpendlyShadows.card,
            ]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Storage Information
            </Text>
            <View style={styles.statsGrid}>
              <View
                style={[
                  styles.statTile,
                  { backgroundColor: colors.background },
                ]}>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Transactions
                </Text>
                <Text style={[styles.statVal, { color: colors.text }]}>
                  {transactions.length}
                </Text>
              </View>
              <View
                style={[
                  styles.statTile,
                  { backgroundColor: colors.background },
                ]}>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Income / Expense
                </Text>
                <Text style={[styles.statVal, { color: colors.text }]}>
                  {incomes.length} / {expenses.length}
                </Text>
              </View>
              <View
                style={[
                  styles.statTile,
                  { backgroundColor: colors.background },
                ]}>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Budgets
                </Text>
                <Text style={[styles.statVal, { color: colors.text }]}>
                  {budgets.length}
                </Text>
              </View>
              <View
                style={[
                  styles.statTile,
                  { backgroundColor: colors.background },
                ]}>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Notifications
                </Text>
                <Text style={[styles.statVal, { color: colors.text }]}>
                  {notifications.length}
                </Text>
              </View>
            </View>

            <View style={styles.metaFooter}>
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                Measured Size: {formatBytes(storageBytes)}
              </Text>
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                Last Backup:{' '}
                {lastBackup
                  ? new Date(lastBackup.createdAt).toLocaleDateString('en-IN')
                  : 'Never'}
              </Text>
            </View>
          </View>

          {/* Backup & Restore */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card },
              SpendlyShadows.card,
            ]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Backup & Restore
            </Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
              Create a full JSON backup of your profile, preferences, transactions, budgets, and notifications.
            </Text>

            <View style={styles.btnRow}>
              <Pressable
                onPress={handleCreateBackup}
                disabled={busyAction !== null}
                style={[styles.primaryBtn, { flex: 1 }]}>
                {busyAction === 'backup' ? (
                  <ActivityIndicator size="small" color={SpendlyColors.white} />
                ) : (
                  <>
                    <Ionicons
                      name="cloud-upload-outline"
                      size={18}
                      color={SpendlyColors.white}
                    />
                    <Text style={styles.primaryBtnText}>Create Backup</Text>
                  </>
                )}
              </Pressable>

              <Pressable
                onPress={handlePickRestoreFile}
                disabled={busyAction !== null}
                style={[
                  styles.secondaryBtn,
                  { flex: 1, backgroundColor: colors.primarySoft },
                ]}>
                {busyAction === 'restore_pick' ? (
                  <ActivityIndicator
                    size="small"
                    color={SpendlyColors.primary}
                  />
                ) : (
                  <>
                    <Ionicons
                      name="cloud-download-outline"
                      size={18}
                      color={SpendlyColors.primary}
                    />
                    <Text style={styles.secondaryBtnText}>Restore Backup</Text>
                  </>
                )}
              </Pressable>
            </View>

            {restorePreview ? (
              <View
                style={[
                  styles.previewBox,
                  { backgroundColor: colors.background },
                ]}>
                <Text style={[styles.previewTitle, { color: colors.text }]}>
                  Backup Ready: {restorePreview.fileName}
                </Text>
                <Text
                  style={[styles.previewSub, { color: colors.textSecondary }]}>
                  Created:{' '}
                  {new Date(restorePreview.backup.createdAt).toLocaleString(
                    'en-IN'
                  )}
                </Text>
                <Text
                  style={[styles.previewSub, { color: colors.textSecondary }]}>
                  Records: {restorePreview.backup.transactions.length}{' '}
                  transactions • {restorePreview.backup.budgets.length} budgets
                </Text>
                <View style={styles.btnRow}>
                  <Pressable
                    onPress={handleConfirmRestore}
                    style={[styles.primaryBtn, { flex: 1 }]}>
                    <Text style={styles.primaryBtnText}>Confirm Restore</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setRestorePreview(null)}
                    style={[
                      styles.secondaryBtn,
                      { backgroundColor: colors.card },
                    ]}>
                    <Text
                      style={[styles.secondaryBtnText, { color: colors.text }]}>
                      Cancel
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </View>

          {/* Export Data */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card },
              SpendlyShadows.card,
            ]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Export Data
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}>
              {EXPORT_SCOPES.map((s) => {
                const active = s.key === exportScope;
                return (
                  <Pressable
                    key={s.key}
                    onPress={() => setExportScope(s.key)}
                    style={[
                      styles.chip,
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
                        styles.chipText,
                        {
                          color: active
                            ? SpendlyColors.white
                            : colors.textSecondary,
                        },
                      ]}>
                      {s.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.formatRow}>
              {EXPORT_FORMATS.map((f) => {
                const active = f.key === exportFormat;
                return (
                  <Pressable
                    key={f.key}
                    onPress={() => setExportFormat(f.key)}
                    style={[
                      styles.formatPill,
                      {
                        backgroundColor: active
                          ? colors.primarySoft
                          : colors.background,
                        borderColor: active
                          ? SpendlyColors.primary
                          : colors.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.formatText,
                        {
                          color: active
                            ? SpendlyColors.primary
                            : colors.textSecondary,
                        },
                      ]}>
                      {f.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={handleExport}
              disabled={busyAction !== null}
              style={styles.primaryBtn}>
              {busyAction === 'export' ? (
                <ActivityIndicator size="small" color={SpendlyColors.white} />
              ) : (
                <>
                  <Ionicons
                    name="share-outline"
                    size={18}
                    color={SpendlyColors.white}
                  />
                  <Text style={styles.primaryBtnText}>
                    Export as {exportFormat.toUpperCase()}
                  </Text>
                </>
              )}
            </Pressable>
          </View>

          {/* Import Data */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card },
              SpendlyShadows.card,
            ]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Import Transactions
            </Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
              Import CSV or JSON transaction files. Duplicates are skipped automatically and invalid rows are reported.
            </Text>

            <Pressable
              onPress={handlePickImportFile}
              disabled={busyAction !== null}
              style={[
                styles.secondaryBtn,
                { backgroundColor: colors.primarySoft },
              ]}>
              {busyAction === 'import_pick' ? (
                <ActivityIndicator size="small" color={SpendlyColors.primary} />
              ) : (
                <>
                  <Ionicons
                    name="document-attach-outline"
                    size={18}
                    color={SpendlyColors.primary}
                  />
                  <Text style={styles.secondaryBtnText}>
                    Select CSV or JSON File
                  </Text>
                </>
              )}
            </Pressable>

            {importPreview ? (
              <View
                style={[
                  styles.previewBox,
                  { backgroundColor: colors.background },
                ]}>
                <Text style={[styles.previewTitle, { color: colors.text }]}>
                  {importPreview.fileName} ({importPreview.format.toUpperCase()})
                </Text>
                <Text
                  style={[styles.previewSub, { color: SpendlyColors.income }]}>
                  Valid new records: {importPreview.validNew.length}
                </Text>
                <Text
                  style={[styles.previewSub, { color: colors.textSecondary }]}>
                  Duplicates skipped: {importPreview.duplicateCount}
                </Text>
                <Text
                  style={[
                    styles.previewSub,
                    {
                      color:
                        importPreview.invalidRecords.length > 0
                          ? SpendlyColors.error
                          : colors.textSecondary,
                    },
                  ]}>
                  Invalid records: {importPreview.invalidRecords.length}
                </Text>

                {importPreview.invalidRecords.slice(0, 5).map((inv) => (
                  <Text key={inv.rowNumber} style={styles.invalidLine}>
                    • Row {inv.rowNumber} ({inv.rawTitle}): {inv.reason}
                  </Text>
                ))}

                <View style={styles.btnRow}>
                  <Pressable
                    onPress={handleConfirmImport}
                    disabled={
                      importPreview.validNew.length === 0 || busyAction !== null
                    }
                    style={[
                      styles.primaryBtn,
                      { flex: 1 },
                      importPreview.validNew.length === 0 && styles.disabled,
                    ]}>
                    <Text style={styles.primaryBtnText}>
                      Import {importPreview.validNew.length} Records
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setImportPreview(null)}
                    style={[
                      styles.secondaryBtn,
                      { backgroundColor: colors.card },
                    ]}>
                    <Text
                      style={[styles.secondaryBtnText, { color: colors.text }]}>
                      Cancel
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </View>

          {/* Clear Data */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card },
              SpendlyShadows.card,
            ]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Clear Local Data
            </Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
              Clears data stored locally on this device only. Your account remains signed in.
            </Text>

            <View style={styles.clearList}>
              <Pressable
                onPress={() =>
                  confirmClear(
                    'Clear All Transactions?',
                    'This will permanently remove all local income and expense transactions on this device.',
                    () => replaceAllTransactions([])
                  )
                }
                style={[styles.clearRow, { borderColor: colors.border }]}>
                <Text style={[styles.clearLabel, { color: colors.text }]}>
                  Clear All Transactions
                </Text>
                <Ionicons
                  name="trash-outline"
                  size={17}
                  color={SpendlyColors.error}
                />
              </Pressable>

              <Pressable
                onPress={() =>
                  confirmClear(
                    'Clear All Budgets?',
                    'This will remove all local budgets on this device.',
                    () => replaceAllBudgets([])
                  )
                }
                style={[styles.clearRow, { borderColor: colors.border }]}>
                <Text style={[styles.clearLabel, { color: colors.text }]}>
                  Clear All Budgets
                </Text>
                <Ionicons
                  name="trash-outline"
                  size={17}
                  color={SpendlyColors.error}
                />
              </Pressable>

              <Pressable
                onPress={() =>
                  confirmClear(
                    'Clear Notification History?',
                    'This will clear all local notifications on this device.',
                    () => clearAllNotifications()
                  )
                }
                style={[styles.clearRow, { borderColor: colors.border }]}>
                <Text style={[styles.clearLabel, { color: colors.text }]}>
                  Clear Notification History
                </Text>
                <Ionicons
                  name="trash-outline"
                  size={17}
                  color={SpendlyColors.error}
                />
              </Pressable>

              <Pressable
                onPress={() =>
                  confirmClear(
                    'Reset App Preferences?',
                    'This will restore default theme, currency, and notification preferences.',
                    () => resetPreferences()
                  )
                }
                style={[styles.clearRow, { borderColor: colors.border }]}>
                <Text style={[styles.clearLabel, { color: colors.text }]}>
                  Reset App Preferences
                </Text>
                <Ionicons
                  name="refresh-outline"
                  size={17}
                  color={SpendlyColors.secondary}
                />
              </Pressable>

              <Pressable
                onPress={handleClearAllData}
                style={[
                  styles.clearAllBtn,
                  { backgroundColor: colors.errorSoft },
                ]}>
                <Ionicons
                  name="warning-outline"
                  size={18}
                  color={SpendlyColors.error}
                />
                <Text style={styles.clearAllText}>
                  Clear All Local App Data
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SpendlySpacing.lg,
    paddingTop: SpendlySpacing.md,
    paddingBottom: SpendlySpacing.xxl,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: 540,
    gap: SpendlySpacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: SpendlyRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 24,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
  },
  card: {
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.md,
  },
  cardTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
  },
  cardSub: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
  },
  statTile: {
    width: '48.5%',
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
    gap: 2,
  },
  statLabel: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
  },
  statVal: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
  },
  metaFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
  },
  metaText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
  },
  btnRow: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
  },
  primaryBtn: {
    minHeight: 48,
    borderRadius: SpendlyRadius.md,
    backgroundColor: SpendlyColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  primaryBtnText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
    color: SpendlyColors.white,
  },
  secondaryBtn: {
    minHeight: 48,
    borderRadius: SpendlyRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  secondaryBtnText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
    color: SpendlyColors.primary,
  },
  disabled: {
    opacity: 0.45,
  },
  previewBox: {
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
    gap: 6,
  },
  previewTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 13.5,
  },
  previewSub: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
  },
  invalidLine: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
    color: SpendlyColors.error,
  },
  chipsRow: {
    gap: SpendlySpacing.sm,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: SpendlyRadius.full,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
  },
  formatRow: {
    flexDirection: 'row',
    gap: SpendlySpacing.sm,
  },
  formatPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: SpendlyRadius.md,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  formatText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 13,
  },
  clearList: {
    gap: SpendlySpacing.sm,
  },
  clearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: SpendlySpacing.md,
    borderRadius: SpendlyRadius.md,
    borderWidth: 1,
  },
  clearLabel: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13.5,
  },
  clearAllBtn: {
    minHeight: 48,
    borderRadius: SpendlyRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  clearAllText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 14,
    color: SpendlyColors.error,
  },
});

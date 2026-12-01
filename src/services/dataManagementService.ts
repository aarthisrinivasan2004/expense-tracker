import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { normalizeExpenseCategory } from '@/constants/expenseCategories';
import { generateFinancialReport } from '@/services/analyticsService';
import {
  buildReportCsv,
  buildReportHtml,
} from '@/services/reportExportService';
import { formatINR } from '@/services/transactionService';
import { AuthUser } from '@/types/auth';
import { BudgetRecord } from '@/types/budget';
import {
  BACKUP_SCHEMA_VERSION,
  ExportFormat,
  ExportScope,
  ImportInvalidRecord,
  ImportPreviewResult,
  LastBackupMeta,
  SpendlyBackupPayload,
} from '@/types/dataManagement';
import { SpendlyNotification } from '@/types/notification';
import { AppPreferences } from '@/types/preferences';
import {
  IncomeCategory,
  PaymentMethod,
  Transaction,
  TransactionCategory,
} from '@/types/transaction';

const LAST_BACKUP_KEY = 'spendly_last_backup_v1';

const MEASURED_KEYS = [
  'spendly_transactions_v1',
  'spendly_budgets_v1',
  'spendly_preferences_v1',
  'spendly_notifications_v1',
  LAST_BACKUP_KEY,
];

const VALID_INCOME_CATS: IncomeCategory[] = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Rental Income',
  'Other',
];

const VALID_PAYMENT_METHODS: PaymentMethod[] = [
  'Cash',
  'Bank Transfer',
  'UPI',
  'Credit Card',
  'Debit Card',
  'Other',
];

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

async function readPickedFileText(uri: string): Promise<string> {
  try {
    const file = new File(uri);
    return await file.text();
  } catch {
    const res = await fetch(uri);
    return res.text();
  }
}

function isValidTransactionObject(item: unknown): item is Transaction {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    (obj.type === 'income' || obj.type === 'expense') &&
    typeof obj.amount === 'number' &&
    Number.isFinite(obj.amount) &&
    obj.amount > 0 &&
    typeof obj.date === 'string' &&
    !Number.isNaN(new Date(obj.date).getTime())
  );
}

function isValidBudgetObject(item: unknown): item is BudgetRecord {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.amount === 'number' &&
    Number.isFinite(obj.amount) &&
    obj.amount > 0 &&
    typeof obj.startDate === 'string' &&
    typeof obj.endDate === 'string'
  );
}

export const dataManagementService = {
  async getLastBackupMeta(): Promise<LastBackupMeta | null> {
    const raw = await AsyncStorage.getItem(LAST_BACKUP_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as LastBackupMeta;
    } catch {
      return null;
    }
  },

  async measureStorageBytes(): Promise<number | null> {
    try {
      const pairs = await AsyncStorage.multiGet(MEASURED_KEYS);
      let totalBytes = 0;
      for (const [, val] of pairs) {
        if (typeof val === 'string') {
          totalBytes += val.length * 2; // UTF-16 approximate size in JS/AsyncStorage
        }
      }
      return totalBytes;
    } catch {
      return null;
    }
  },

  async createAndShareBackup(params: {
    user: AuthUser | null;
    preferences: AppPreferences;
    transactions: Transaction[];
    budgets: BudgetRecord[];
    notifications: SpendlyNotification[];
  }): Promise<LastBackupMeta> {
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    const fileName = `spendly_backup_${stamp}.json`;

    const payload: SpendlyBackupPayload = {
      app: 'Spendly',
      schemaVersion: BACKUP_SCHEMA_VERSION,
      createdAt: now.toISOString(),
      profile: params.user
        ? {
            fullName: params.user.fullName,
            email: params.user.email,
            phone: params.user.phone,
            dateOfBirth: params.user.dateOfBirth,
            gender: params.user.gender,
            occupation: params.user.occupation,
          }
        : null,
      preferences: params.preferences,
      transactions: params.transactions,
      budgets: params.budgets,
      notifications: params.notifications,
    };

    const json = JSON.stringify(payload, null, 2);
    const file = new File(Paths.cache, fileName);
    file.write(json);

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/json',
        dialogTitle: 'Save Spendly Backup',
      });
    }

    const meta: LastBackupMeta = {
      fileName,
      createdAt: payload.createdAt,
      transactionCount: params.transactions.length,
      budgetCount: params.budgets.length,
    };
    await AsyncStorage.setItem(LAST_BACKUP_KEY, JSON.stringify(meta));
    return meta;
  },

  async pickAndValidateBackup(): Promise<{
    fileName: string;
    backup: SpendlyBackupPayload;
  } | null> {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/plain', '*/*'],
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets[0]) {
      return null;
    }

    const asset = result.assets[0];
    const rawText = await readPickedFileText(asset.uri);

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error('Selected file is not valid JSON.');
    }

    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid backup structure.');
    }

    const obj = parsed as Record<string, unknown>;
    if (obj.app !== 'Spendly') {
      throw new Error('This file is not a valid Spendly backup.');
    }

    if (obj.schemaVersion !== BACKUP_SCHEMA_VERSION) {
      throw new Error(
        `Unsupported backup schema version (${String(obj.schemaVersion)}).`
      );
    }

    if (
      !Array.isArray(obj.transactions) ||
      !obj.transactions.every(isValidTransactionObject)
    ) {
      throw new Error('Backup contains invalid or corrupted transaction data.');
    }

    if (!Array.isArray(obj.budgets) || !obj.budgets.every(isValidBudgetObject)) {
      throw new Error('Backup contains invalid or corrupted budget data.');
    }

    const notifications = Array.isArray(obj.notifications)
      ? (obj.notifications as SpendlyNotification[])
      : [];

    return {
      fileName: asset.name,
      backup: {
        app: 'Spendly',
        schemaVersion: BACKUP_SCHEMA_VERSION,
        createdAt:
          typeof obj.createdAt === 'string'
            ? obj.createdAt
            : new Date().toISOString(),
        profile: (obj.profile as SpendlyBackupPayload['profile']) ?? null,
        preferences: obj.preferences as AppPreferences,
        transactions: obj.transactions,
        budgets: obj.budgets,
        notifications,
      },
    };
  },

  async exportScopedData(params: {
    scope: ExportScope;
    format: ExportFormat;
    transactions: Transaction[];
    budgets: BudgetRecord[];
    preferences: AppPreferences;
  }): Promise<void> {
    const { scope, format, transactions, budgets, preferences } = params;

    if (scope === 'monthly_summary' && format === 'pdf') {
      const report = generateFinancialReport(transactions, budgets, 'monthly');
      const html = buildReportHtml(report);
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          UTI: 'com.adobe.pdf',
        });
      }
      return;
    }

    if (scope === 'monthly_summary' && format === 'csv') {
      const report = generateFinancialReport(transactions, budgets, 'monthly');
      const csv = buildReportCsv(report);
      const file = new File(
        Paths.cache,
        `spendly_monthly_summary_${Date.now()}.csv`
      );
      file.write(csv);
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { mimeType: 'text/csv' });
      }
      return;
    }

    const scopedTxns =
      scope === 'income_only'
        ? transactions.filter((t) => t.type === 'income')
        : scope === 'expenses_only'
          ? transactions.filter((t) => t.type === 'expense')
          : transactions;

    if (format === 'json') {
      const jsonObj =
        scope === 'budgets'
          ? {
              app: 'Spendly',
              exportedAt: new Date().toISOString(),
              scope,
              budgets,
            }
          : scope === 'complete'
            ? {
                app: 'Spendly',
                exportedAt: new Date().toISOString(),
                scope,
                currency: preferences.currency,
                transactions,
                budgets,
              }
            : {
                app: 'Spendly',
                exportedAt: new Date().toISOString(),
                scope,
                transactions: scopedTxns,
              };

      const file = new File(
        Paths.cache,
        `spendly_export_${scope}_${Date.now()}.json`
      );
      file.write(JSON.stringify(jsonObj, null, 2));
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { mimeType: 'application/json' });
      }
      return;
    }

    if (format === 'csv') {
      const lines: string[] = [];
      if (scope === 'budgets') {
        lines.push(
          ['ID', 'Name', 'Amount', 'Type', 'Category', 'Start Date', 'End Date']
            .map(escapeCsvCell)
            .join(',')
        );
        for (const b of budgets) {
          lines.push(
            [
              b.id,
              b.name,
              b.amount,
              b.type,
              b.categoryId ?? 'Overall',
              b.startDate.slice(0, 10),
              b.endDate.slice(0, 10),
            ]
              .map(escapeCsvCell)
              .join(',')
          );
        }
      } else {
        lines.push(
          [
            'ID',
            'Date',
            'Title',
            'Type',
            'Category',
            'Payment Method',
            'Amount',
            'Notes',
          ]
            .map(escapeCsvCell)
            .join(',')
        );
        for (const t of scopedTxns) {
          lines.push(
            [
              t.id,
              t.date.slice(0, 10),
              t.title,
              t.type,
              t.category,
              t.paymentMethod ?? 'UPI',
              t.amount,
              t.note ?? '',
            ]
              .map(escapeCsvCell)
              .join(',')
          );
        }
      }

      const file = new File(
        Paths.cache,
        `spendly_export_${scope}_${Date.now()}.csv`
      );
      file.write(lines.join('\n'));
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { mimeType: 'text/csv' });
      }
      return;
    }

    // PDF for all scopes
    const report = generateFinancialReport(transactions, budgets, 'yearly');
    const totalInc = scopedTxns
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const totalExp = scopedTxns
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    const rowsHtml =
      scope === 'budgets'
        ? budgets
            .map(
              (b) =>
                `<tr><td>${b.name}</td><td>${b.categoryId ?? 'Overall'}</td><td>${b.startDate.slice(0, 10)} – ${b.endDate.slice(0, 10)}</td><td style="text-align:right;">${formatINR(b.amount)}</td></tr>`
            )
            .join('')
        : scopedTxns
            .map(
              (t) =>
                `<tr><td>${t.date.slice(0, 10)}</td><td>${t.title}</td><td>${t.type}</td><td>${t.category}</td><td style="text-align:right;">${formatINR(t.amount)}</td></tr>`
            )
            .join('');

    const html = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8" /><style>
        body { font-family: -apple-system, sans-serif; padding: 24px; color: #25243A; }
        h1 { color: #6C63FF; margin-bottom: 4px; }
        p { color: #6E6D86; font-size: 13px; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 12px; }
        th { background: #F7F7FC; text-align: left; padding: 8px; border-bottom: 1px solid #E6E5F2; }
        td { padding: 8px; border-bottom: 1px solid #F0EFF8; }
      </style></head>
      <body>
        <h1>Spendly Export (${scope.replace(/_/g, ' ')})</h1>
        <p>Generated: ${new Date().toLocaleString('en-IN')} • Income: ${formatINR(totalInc)} • Expenses: ${formatINR(totalExp)} • Budgets: ${report.budgetSummary.activeCount}</p>
        <table>
          <thead><tr>${
            scope === 'budgets'
              ? '<th>Name</th><th>Category</th><th>Period</th><th style="text-align:right;">Limit</th>'
              : '<th>Date</th><th>Title</th><th>Type</th><th>Category</th><th style="text-align:right;">Amount</th>'
          }</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        UTI: 'com.adobe.pdf',
      });
    }
  },

  async pickAndParseImportFile(
    existingTransactions: Transaction[]
  ): Promise<ImportPreviewResult | null> {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['text/csv', 'text/comma-separated-values', 'application/json', 'text/plain', '*/*'],
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets[0]) {
      return null;
    }

    const asset = result.assets[0];
    const rawText = await readPickedFileText(asset.uri);
    const trimmed = rawText.trim();
    const isJson =
      asset.name.toLowerCase().endsWith('.json') ||
      trimmed.startsWith('{') ||
      trimmed.startsWith('[');

    const rawRecords: Record<string, unknown>[] = [];

    if (isJson) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        throw new Error('Selected JSON file could not be parsed.');
      }
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item && typeof item === 'object') {
            rawRecords.push(item as Record<string, unknown>);
          }
        }
      } else if (
        parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as Record<string, unknown>).transactions)
      ) {
        for (const item of (parsed as Record<string, unknown>)
          .transactions as unknown[]) {
          if (item && typeof item === 'object') {
            rawRecords.push(item as Record<string, unknown>);
          }
        }
      } else {
        throw new Error(
          'JSON file must contain an array of transactions or a { "transactions": [...] } object.'
        );
      }
    } else {
      const lines = trimmed
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      if (lines.length < 2) {
        throw new Error('CSV file must include a header row and at least one record.');
      }

      const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
      for (let i = 1; i < lines.length; i += 1) {
        const cols = parseCsvLine(lines[i]);
        const rowObj: Record<string, unknown> = {};
        headers.forEach((h, idx) => {
          rowObj[h] = cols[idx] ?? '';
        });
        rawRecords.push(rowObj);
      }
    }

    const existingIds = new Set(existingTransactions.map((t) => t.id));
    const existingFingerprints = new Set(
      existingTransactions.map(
        (t) =>
          `${t.title.trim().toLowerCase()}|${t.amount}|${t.type}|${t.date.slice(0, 10)}`
      )
    );

    const validNew: Transaction[] = [];
    const invalidRecords: ImportInvalidRecord[] = [];
    let duplicateCount = 0;

    rawRecords.forEach((rec, index) => {
      const rowNumber = index + 1;
      const title = String(rec.title ?? '').trim();
      const rawAmount = Number(String(rec.amount ?? '').replace(/,/g, '').trim());
      const rawType = String(rec.type ?? '').trim().toLowerCase();
      const rawDate = String(rec.date ?? '').trim();
      const rawCategory = String(rec.category ?? 'Other').trim();
      const rawMethod = String(
        rec.paymentMethod ?? rec['payment method'] ?? 'UPI'
      ).trim();
      const note = String(rec.note ?? rec.notes ?? '').trim();
      const rawId = typeof rec.id === 'string' && rec.id.trim() ? rec.id.trim() : '';

      if (title.length < 2) {
        invalidRecords.push({
          rowNumber,
          rawTitle: title || '(Empty)',
          reason: 'Title is missing or shorter than 2 characters.',
        });
        return;
      }

      if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
        invalidRecords.push({
          rowNumber,
          rawTitle: title,
          reason: 'Amount must be a number greater than zero.',
        });
        return;
      }

      if (rawType !== 'income' && rawType !== 'expense') {
        invalidRecords.push({
          rowNumber,
          rawTitle: title,
          reason: 'Type must be "income" or "expense".',
        });
        return;
      }

      const parsedDate = new Date(
        /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? `${rawDate}T12:00:00` : rawDate
      );
      if (!rawDate || Number.isNaN(parsedDate.getTime())) {
        invalidRecords.push({
          rowNumber,
          rawTitle: title,
          reason: 'Invalid date format (use YYYY-MM-DD or ISO date).',
        });
        return;
      }

      const isoDate = parsedDate.toISOString();
      const fingerprint = `${title.toLowerCase()}|${rawAmount}|${rawType}|${isoDate.slice(0, 10)}`;

      if ((rawId && existingIds.has(rawId)) || existingFingerprints.has(fingerprint)) {
        duplicateCount += 1;
        return;
      }

      const category: TransactionCategory =
        rawType === 'income'
          ? VALID_INCOME_CATS.includes(rawCategory as IncomeCategory)
            ? (rawCategory as IncomeCategory)
            : 'Other'
          : normalizeExpenseCategory(rawCategory);

      const paymentMethod: PaymentMethod = VALID_PAYMENT_METHODS.includes(
        rawMethod as PaymentMethod
      )
        ? (rawMethod as PaymentMethod)
        : 'UPI';

      const id =
        rawId || `imp_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}`;

      existingIds.add(id);
      existingFingerprints.add(fingerprint);

      validNew.push({
        id,
        title,
        amount: rawAmount,
        type: rawType,
        category,
        date: isoDate,
        paymentMethod,
        note: note || undefined,
        createdAt: new Date().toISOString(),
      });
    });

    return {
      fileName: asset.name,
      format: isJson ? 'json' : 'csv',
      totalParsed: rawRecords.length,
      validNew,
      duplicateCount,
      invalidRecords,
    };
  },
};

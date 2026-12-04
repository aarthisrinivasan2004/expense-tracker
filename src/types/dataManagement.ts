import { BudgetRecord } from '@/types/budget';
import { SpendlyNotification } from '@/types/notification';
import { AppPreferences } from '@/types/preferences';
import { Transaction } from '@/types/transaction';

export const BACKUP_SCHEMA_VERSION = 1;

export interface BackupProfileSnapshot {
  fullName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  occupation?: string;
}

export interface SpendlyBackupPayload {
  app: 'Spendly';
  schemaVersion: number;
  createdAt: string;
  profile: BackupProfileSnapshot | null;
  preferences: AppPreferences;
  transactions: Transaction[];
  budgets: BudgetRecord[];
  notifications: SpendlyNotification[];
}

export interface LastBackupMeta {
  fileName: string;
  createdAt: string;
  transactionCount: number;
  budgetCount: number;
}

export type ExportScope =
  | 'all_transactions'
  | 'income_only'
  | 'expenses_only'
  | 'budgets'
  | 'monthly_summary'
  | 'complete';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ImportInvalidRecord {
  rowNumber: number;
  rawTitle: string;
  reason: string;
}

export interface ImportPreviewResult {
  fileName: string;
  format: 'csv' | 'json';
  totalParsed: number;
  validNew: Transaction[];
  duplicateCount: number;
  invalidRecords: ImportInvalidRecord[];
}

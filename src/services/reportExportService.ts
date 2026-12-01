import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { formatINR } from '@/services/transactionService';
import { FinancialReportData } from '@/types/analytics';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildReportHtml(report: FinancialReportData): string {
  const expenseRows =
    report.expenseBreakdown.length > 0
      ? report.expenseBreakdown
          .map(
            (item) => `
          <tr>
            <td>${escapeHtml(item.category)}</td>
            <td>${item.count}</td>
            <td>${item.percentage}%</td>
            <td style="text-align:right;">${escapeHtml(formatINR(item.amount))}</td>
          </tr>`
          )
          .join('')
      : `<tr><td colspan="4" style="text-align:center;color:#6E6D86;">No expenses in this period</td></tr>`;

  const incomeRows =
    report.incomeBreakdown.length > 0
      ? report.incomeBreakdown
          .map(
            (item) => `
          <tr>
            <td>${escapeHtml(item.label)}</td>
            <td>${item.count}</td>
            <td>${item.percentage}%</td>
            <td style="text-align:right;color:#32B67A;font-weight:600;">${escapeHtml(formatINR(item.amount))}</td>
          </tr>`
          )
          .join('')
      : `<tr><td colspan="4" style="text-align:center;color:#6E6D86;">No income in this period</td></tr>`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; color: #25243A; padding: 28px; background: #FFFFFF; }
    .header { border-bottom: 2px solid #6C63FF; padding-bottom: 14px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-end; }
    .brand { font-size: 26px; font-weight: 700; color: #6C63FF; margin: 0; }
    .subtitle { font-size: 13px; color: #6E6D86; margin: 4px 0 0; }
    .meta { text-align: right; font-size: 12px; color: #6E6D86; }
    .summary-grid { display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
    .summary-box { flex: 1; min-width: 120px; background: #F7F7FC; border-radius: 10px; padding: 12px; }
    .summary-label { font-size: 11px; color: #6E6D86; margin-bottom: 4px; }
    .summary-val { font-size: 17px; font-weight: 700; }
    h2 { font-size: 15px; color: #25243A; margin: 22px 0 10px; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    th { background: #F7F7FC; color: #6E6D86; text-align: left; padding: 8px 10px; border-bottom: 1px solid #E6E5F2; }
    td { padding: 8px 10px; border-bottom: 1px solid #F0EFF8; }
    .budget-box { background: #EEEDFF; border-radius: 10px; padding: 14px; font-size: 13px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="brand">Spendly</h1>
      <p class="subtitle">${escapeHtml(report.title)} • ${escapeHtml(report.dateRangeLabel)}</p>
    </div>
    <div class="meta">Generated: ${escapeHtml(report.generatedAt)}</div>
  </div>

  <div class="summary-grid">
    <div class="summary-box">
      <div class="summary-label">Total Income</div>
      <div class="summary-val" style="color:#32B67A;">${escapeHtml(formatINR(report.summary.totalIncome))}</div>
    </div>
    <div class="summary-box">
      <div class="summary-label">Total Expenses</div>
      <div class="summary-val" style="color:#FF8066;">${escapeHtml(formatINR(report.summary.totalExpenses))}</div>
    </div>
    <div class="summary-box">
      <div class="summary-label">Net Savings</div>
      <div class="summary-val" style="color:#6C63FF;">${escapeHtml(formatINR(report.summary.netSavings))}</div>
    </div>
    <div class="summary-box">
      <div class="summary-label">Savings Rate</div>
      <div class="summary-val">${report.summary.savingsRate}%</div>
    </div>
  </div>

  <h2>Expense Category Breakdown</h2>
  <table>
    <thead>
      <tr>
        <th>Category</th>
        <th>Count</th>
        <th>Share</th>
        <th style="text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${expenseRows}</tbody>
  </table>

  <h2>Income Source Breakdown</h2>
  <table>
    <thead>
      <tr>
        <th>Source</th>
        <th>Count</th>
        <th>Share</th>
        <th style="text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${incomeRows}</tbody>
  </table>

  <h2>Budget Summary</h2>
  <div class="budget-box">
    Total Active Budget: <strong>${escapeHtml(formatINR(report.budgetSummary.totalBudget))}</strong> &nbsp;|&nbsp;
    Spent: <strong>${escapeHtml(formatINR(report.budgetSummary.totalSpent))}</strong> &nbsp;|&nbsp;
    Remaining: <strong>${escapeHtml(formatINR(report.budgetSummary.remainingBudget))}</strong> (${report.budgetSummary.usagePercent}% used)
  </div>
</body>
</html>
  `;
}

export function buildReportCsv(report: FinancialReportData): string {
  const lines: string[] = [
    ['Spendly Financial Report', report.title].map(escapeCsvCell).join(','),
    ['Period', report.dateRangeLabel].map(escapeCsvCell).join(','),
    ['Generated At', report.generatedAt].map(escapeCsvCell).join(','),
    ['Total Income', report.summary.totalIncome].map(escapeCsvCell).join(','),
    ['Total Expenses', report.summary.totalExpenses].map(escapeCsvCell).join(','),
    ['Net Savings', report.summary.netSavings].map(escapeCsvCell).join(','),
    ['Savings Rate (%)', report.summary.savingsRate].map(escapeCsvCell).join(','),
    ['Total Budget', report.budgetSummary.totalBudget].map(escapeCsvCell).join(','),
    ['Budget Spent', report.budgetSummary.totalSpent].map(escapeCsvCell).join(','),
    '',
    ['ID', 'Date', 'Title', 'Type', 'Category', 'Payment Method', 'Amount', 'Notes']
      .map(escapeCsvCell)
      .join(','),
  ];

  for (const txn of report.transactions) {
    lines.push(
      [
        txn.id,
        txn.date.slice(0, 10),
        txn.title,
        txn.type,
        txn.category,
        txn.paymentMethod ?? 'UPI',
        txn.amount,
        txn.note ?? '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return lines.join('\n');
}

export async function exportReportAsPDF(
  report: FinancialReportData
): Promise<void> {
  const html = buildReportHtml(report);
  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `${report.title} (PDF)`,
      UTI: 'com.adobe.pdf',
    });
  }
}

export async function exportReportAsCSV(
  report: FinancialReportData
): Promise<void> {
  const csv = buildReportCsv(report);
  const fileName = `spendly_report_${report.periodType}_${Date.now()}.csv`;
  const file = new File(Paths.cache, fileName);
  file.write(csv);

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/csv',
      dialogTitle: `${report.title} (CSV)`,
    });
  }
}

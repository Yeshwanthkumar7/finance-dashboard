import { getCategoryMeta } from '../constants/categories';
import { toDateString } from './date';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTransactionsToCsv(transactions, currencyCode = 'INR') {
  const headers = ['Date', 'Type', 'Category', 'Description', `Amount (${currencyCode})`, 'Recurring', 'Notes'];
  const rows = transactions.map((tx) => [
    tx.date,
    tx.type,
    getCategoryMeta(tx.category).label,
    tx.description,
    tx.type === 'expense' ? -Math.abs(Number(tx.amount)) : Math.abs(Number(tx.amount)),
    tx.recurringId ? 'Yes' : 'No',
    tx.notes || '',
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `monetra-transactions-${toDateString()}.csv`);
}

export function exportBackupToJson(state) {
  const payload = {
    app: 'Monetra Personal Finance Dashboard',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      transactions: state.transactions,
      budgets: state.budgets,
      goals: state.goals,
      recurringRules: state.recurringRules,
      profile: state.profile,
      settings: state.settings,
    },
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  triggerDownload(blob, `monetra-backup-${toDateString()}.json`);
}

export function validateBackupPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Backup file must contain a valid JSON object.' };
  }

  const data = raw.data && typeof raw.data === 'object' ? raw.data : raw;

  if (!Array.isArray(data.transactions)) {
    return { valid: false, error: 'Missing or invalid "transactions" list in backup file.' };
  }

  for (const tx of data.transactions) {
    if (
      !tx ||
      typeof tx.id !== 'string' ||
      typeof tx.description !== 'string' ||
      !['income', 'expense'].includes(tx.type) ||
      !Number.isFinite(Number(tx.amount)) ||
      typeof tx.date !== 'string'
    ) {
      return { valid: false, error: 'One or more transactions in the backup file are malformed.' };
    }
  }

  const budgets = data.budgets && typeof data.budgets === 'object' ? data.budgets : {};
  const goals = Array.isArray(data.goals) ? data.goals : [];
  const recurringRules = Array.isArray(data.recurringRules) ? data.recurringRules : [];
  const profile = data.profile && typeof data.profile === 'object' ? data.profile : {};
  const settings = data.settings && typeof data.settings === 'object' ? data.settings : {};

  return {
    valid: true,
    data: {
      transactions: data.transactions,
      budgets,
      goals,
      recurringRules,
      profile: {
        displayName: typeof profile.displayName === 'string' ? profile.displayName : '',
        avatarColor: typeof profile.avatarColor === 'string' ? profile.avatarColor : '#6366f1',
      },
      settings: {
        theme: settings.theme === 'light' ? 'light' : 'dark',
        themeVersion: 2,
        currency: typeof settings.currency === 'string' ? settings.currency : 'INR',
        hideAmounts: Boolean(settings.hideAmounts),
      },
    },
  };
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

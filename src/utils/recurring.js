import { getClampedDayDate, parseLocalDate, toDateString } from './date';

export const RECURRING_FREQUENCIES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export function getNextOccurrenceDate(currentDateStr, frequency, anchorDay) {
  const date = parseLocalDate(currentDateStr);
  switch (frequency) {
    case 'daily': {
      date.setDate(date.getDate() + 1);
      return toDateString(date);
    }
    case 'weekly': {
      date.setDate(date.getDate() + 7);
      return toDateString(date);
    }
    case 'yearly': {
      const targetYear = date.getFullYear() + 1;
      const targetMonth = date.getMonth();
      const day = anchorDay || date.getDate();
      return getClampedDayDate(targetYear, targetMonth, day);
    }
    case 'monthly':
    default: {
      const targetMonthIndex = date.getMonth() + 1;
      const targetYear = date.getFullYear() + Math.floor(targetMonthIndex / 12);
      const normalizedMonth = targetMonthIndex % 12;
      const day = anchorDay || date.getDate();
      return getClampedDayDate(targetYear, normalizedMonth, day);
    }
  }
}

/**
 * Deterministically generates due recurring transactions up to todayStr
 * without creating duplicates across page refreshes.
 */
export function generateDueRecurringTransactions(
  recurringRules = [],
  existingTransactions = [],
  todayStr = toDateString(new Date())
) {
  if (!Array.isArray(recurringRules) || recurringRules.length === 0) {
    return { newTransactions: [], hasChanges: false };
  }

  const existingKeys = new Set();
  for (const tx of existingTransactions) {
    if (tx.recurringId) {
      const occ = tx.occurrenceDate || tx.date;
      existingKeys.add(`${tx.recurringId}__${occ}`);
    }
  }

  const newTransactions = [];
  const MAX_OCCURRENCES_PER_RULE = 60;

  for (const rule of recurringRules) {
    if (!rule || !rule.active || !rule.startDate) continue;

    const anchorDay = parseLocalDate(rule.startDate).getDate();
    let cursor = rule.startDate;
    let guard = 0;

    while (cursor <= todayStr && guard < MAX_OCCURRENCES_PER_RULE) {
      const compositeKey = `${rule.id}__${cursor}`;
      if (!existingKeys.has(compositeKey)) {
        existingKeys.add(compositeKey);
        newTransactions.push({
          id: `tx-rec-${rule.id}-${cursor}`,
          description: rule.description,
          amount: Number(rule.amount),
          type: rule.type,
          category: rule.category,
          date: cursor,
          notes: rule.notes || `Recurring (${rule.frequency})`,
          recurringId: rule.id,
          occurrenceDate: cursor,
          isRecurringInstance: true,
        });
      }
      cursor = getNextOccurrenceDate(cursor, rule.frequency, anchorDay);
      guard += 1;
    }
  }

  return {
    newTransactions,
    hasChanges: newTransactions.length > 0,
  };
}

export function getDaysBetweenDates(fromDateStr, toDateStr) {
  const from = parseLocalDate(fromDateStr);
  const to = parseLocalDate(toDateStr);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}

/**
 * Returns the next upcoming unposted due date (>= todayStr) for each active recurring expense rule.
 */
export function getUpcomingRecurringBills(
  recurringRules = [],
  todayStr = toDateString(new Date()),
  limit = 10,
  existingTransactions = []
) {
  if (!Array.isArray(recurringRules) || recurringRules.length === 0) return [];

  const postedKeys = new Set();
  for (const tx of existingTransactions) {
    if (tx.recurringId) {
      postedKeys.add(`${tx.recurringId}__${tx.occurrenceDate || tx.date}`);
    }
  }

  const upcoming = [];
  const MAX_STEPS = 120;

  for (const rule of recurringRules) {
    if (!rule || !rule.active || rule.type !== 'expense' || !rule.startDate) continue;

    const anchorDay = parseLocalDate(rule.startDate).getDate();
    let cursor = rule.startDate;
    let guard = 0;

    while (
      (cursor < todayStr || postedKeys.has(`${rule.id}__${cursor}`)) &&
      guard < MAX_STEPS
    ) {
      cursor = getNextOccurrenceDate(cursor, rule.frequency, anchorDay);
      guard += 1;
    }

    if (cursor >= todayStr) {
      upcoming.push({
        ruleId: rule.id,
        description: rule.description,
        amount: Number(rule.amount) || 0,
        category: rule.category,
        frequency: rule.frequency,
        dueDate: cursor,
        daysUntilDue: getDaysBetweenDates(todayStr, cursor),
      });
    }
  }

  return upcoming
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, limit);
}

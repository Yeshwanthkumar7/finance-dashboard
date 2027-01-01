export function toDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return new Date();
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
}

export function getMonthKey(dateInput = new Date()) {
  if (typeof dateInput === 'string') {
    return dateInput.slice(0, 7);
  }
  const year = dateInput.getFullYear();
  const month = String(dateInput.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatDisplayDate(dateStr) {
  const date = parseLocalDate(dateStr);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatMonthLabel(monthKey, format = 'short') {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || '';
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  if (format === 'monthOnly') {
    return new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date);
  }
  return new Intl.DateTimeFormat('en-US', {
    month: format === 'long' ? 'long' : 'short',
    year: 'numeric',
  }).format(date);
}

export function shiftMonth(monthKey, delta) {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return getMonthKey(date);
}

export function getLastNMonths(n = 6, fromDate = new Date()) {
  const currentKey = getMonthKey(fromDate);
  const months = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const key = shiftMonth(currentKey, -i);
    months.push({
      key,
      label: formatMonthLabel(key, 'monthOnly'),
      fullLabel: formatMonthLabel(key, 'short'),
    });
  }
  return months;
}

export function getClampedDayDate(year, monthIndex, targetDay) {
  const maxDay = new Date(year, monthIndex + 1, 0).getDate();
  const day = Math.min(targetDay, maxDay);
  return toDateString(new Date(year, monthIndex, day));
}

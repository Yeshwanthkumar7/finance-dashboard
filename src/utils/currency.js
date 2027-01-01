export const CURRENCIES = [
  { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'Indian Rupee (INR)' },
  { code: 'USD', symbol: '$', locale: 'en-US', label: 'US Dollar (USD)' },
  { code: 'EUR', symbol: '€', locale: 'de-DE', label: 'Euro (EUR)' },
  { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'British Pound (GBP)' },
  { code: 'JPY', symbol: '¥', locale: 'ja-JP', label: 'Japanese Yen (JPY)' },
  { code: 'AUD', symbol: 'A$', locale: 'en-AU', label: 'Australian Dollar (AUD)' },
  { code: 'CAD', symbol: 'C$', locale: 'en-CA', label: 'Canadian Dollar (CAD)' },
];

export function getCurrencyConfig(currencyCode = 'INR') {
  return CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
}

export function formatCurrency(amount, currencyCode = 'INR', options = {}) {
  const { compact = false, maximumFractionDigits } = options;
  const safeValue = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const normalized = Object.is(safeValue, -0) ? 0 : safeValue;
  const config = getCurrencyConfig(currencyCode);

  const defaultDecimals = currencyCode === 'JPY' ? 0 : 0;
  const hasDecimals = Math.abs(normalized % 1) > 0.001;

  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    notation: compact ? 'compact' : 'standard',
    minimumFractionDigits:
      maximumFractionDigits !== undefined
        ? Math.min(maximumFractionDigits, hasDecimals ? 2 : 0)
        : 0,
    maximumFractionDigits:
      maximumFractionDigits !== undefined
        ? maximumFractionDigits
        : compact
        ? 1
        : hasDecimals
        ? 2
        : defaultDecimals,
  }).format(normalized);
}

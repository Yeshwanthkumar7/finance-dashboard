import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils/currency';

export function Amount({ value, compact = false, prefix = '', className = '' }) {
  const { currency, hideAmounts } = useFinance();
  const formatted = formatCurrency(value, currency, { compact });

  return (
    <span
      className={`tabular-nums inline-block ${
        hideAmounts ? 'money-blur' : 'money-clear'
      } ${className}`}
      aria-label={hideAmounts ? 'Amount hidden for privacy' : undefined}
    >
      {prefix}
      {formatted}
    </span>
  );
}

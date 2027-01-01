import { useFinance } from '../../context/FinanceContext';
import { useCountUp } from '../../hooks/useCountUp';
import { formatCurrency } from '../../utils/currency';

export function AnimatedNumber({
  value,
  type = 'currency',
  currency = 'INR',
  decimals = 0,
  duration = 320,
  className = '',
}) {
  const { hideAmounts } = useFinance();
  const animated = useCountUp(Number(value) || 0, duration);

  let formatted = '';
  if (type === 'currency') {
    formatted = formatCurrency(animated, currency);
  } else if (type === 'percent') {
    formatted = `${animated.toFixed(decimals)}%`;
  } else {
    formatted = Math.round(animated).toLocaleString();
  }

  const shouldBlur = type === 'currency' && hideAmounts;

  return (
    <span
      className={`tabular-nums inline-block ${
        shouldBlur ? 'money-blur' : 'money-clear'
      } ${className}`}
      aria-label={shouldBlur ? 'Amount hidden for privacy' : undefined}
    >
      {formatted}
    </span>
  );
}

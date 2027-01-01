import { useEffect, useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { getCurrencyConfig } from '../../utils/currency';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export function BudgetEditModal({ category, currentLimit, onClose }) {
  const { updateBudget, currency } = useFinance();
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');

  const symbol = getCurrencyConfig(currency).symbol;

  useEffect(() => {
    if (category) {
      setLimit(currentLimit > 0 ? String(currentLimit) : '');
      setError('');
    }
  }, [category, currentLimit]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const numeric = Number(limit);
    if (limit.trim() === '' || !Number.isFinite(numeric) || numeric < 0) {
      setError('Enter a valid non-negative monthly budget limit (0 to remove limit).');
      return;
    }
    updateBudget(category.id, numeric);
    onClose();
  };

  return (
    <Modal
      isOpen={Boolean(category)}
      onClose={onClose}
      title={category ? `Set Budget: ${category.label}` : 'Set Budget'}
      subtitle="Define a monthly spending limit for this category."
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="budget-limit-input"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
          >
            Monthly Limit ({symbol})
          </label>
          <input
            id="budget-limit-input"
            type="number"
            min="0"
            step="100"
            placeholder="e.g., 8000"
            value={limit}
            onChange={(e) => {
              setLimit(e.target.value);
              if (error) setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'budget-limit-error' : undefined}
            className="input-control w-full h-10 px-3 rounded-xl text-sm tabular-nums"
          />
          {error && (
            <p id="budget-limit-error" className="text-xs text-rose-600 dark:text-rose-400 mt-1">
              {error}
            </p>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Set to 0 to leave this category unbudgeted.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save Limit</Button>
        </div>
      </form>
    </Modal>
  );
}

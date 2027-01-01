import { useEffect, useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, getCurrencyConfig } from '../../utils/currency';
import { Amount } from '../ui/Amount';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export function ContributeModal({ goal, onClose }) {
  const { contributeToGoal, currency } = useFinance();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  const symbol = getCurrencyConfig(currency).symbol;

  useEffect(() => {
    if (goal) {
      setAmount('');
      setError('');
    }
  }, [goal]);

  const remaining = goal ? Math.max(0, goal.targetAmount - goal.currentAmount) : 0;
  const quickAmounts = currency === 'INR' ? [1000, 5000, 10000] : [50, 100, 500];

  const handleSubmit = (event) => {
    event.preventDefault();
    const numeric = Number(amount);
    if (!amount || !Number.isFinite(numeric) || numeric <= 0) {
      setError('Enter a contribution amount greater than 0.');
      return;
    }
    contributeToGoal(goal.id, numeric);
    onClose();
  };

  return (
    <Modal
      isOpen={Boolean(goal)}
      onClose={onClose}
      title={goal ? `Add Funds to "${goal.name}"` : 'Add Funds'}
      subtitle={
        goal ? (
          <span>
            Remaining to target: <Amount value={remaining} />
          </span>
        ) : (
          ''
        )
      }
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="contribute-amount"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
          >
            Contribution Amount ({symbol})
          </label>
          <input
            id="contribute-amount"
            type="number"
            min="1"
            step="any"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (error) setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'contribute-error' : undefined}
            className="input-control w-full h-10 px-3 rounded-xl text-sm tabular-nums"
          />
          {error && (
            <p id="contribute-error" className="text-xs text-rose-600 dark:text-rose-400 mt-1">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {quickAmounts.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setAmount(String(preset));
                setError('');
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/12 hover:bg-indigo-500/22 text-indigo-800 dark:bg-indigo-400/12 dark:hover:bg-indigo-400/22 dark:text-indigo-200 border border-indigo-400/25 transition-colors cursor-pointer"
            >
              +{formatCurrency(preset, currency)}
            </button>
          ))}
          {remaining > 0 && (
            <button
              type="button"
              onClick={() => {
                setAmount(String(remaining));
                setError('');
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 dark:text-emerald-300 transition-colors cursor-pointer"
            >
              Complete ({formatCurrency(remaining, currency)})
            </button>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Add Funds</Button>
        </div>
      </form>
    </Modal>
  );
}

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Repeat } from 'lucide-react';
import { getCategoriesByType } from '../../constants/categories';
import { useFinance } from '../../context/FinanceContext';
import { getCurrencyConfig } from '../../utils/currency';
import { toDateString } from '../../utils/date';
import { RECURRING_FREQUENCIES } from '../../utils/recurring';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export function TransactionModal() {
  const {
    isTxModalOpen,
    editingTx,
    closeTransactionModal,
    addTransaction,
    updateTransaction,
    currency,
  } = useFinance();

  const currencySymbol = getCurrencyConfig(currency).symbol;
  const isEditing = Boolean(editingTx);

  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('food');
  const [date, setDate] = useState(toDateString());
  const [notes, setNotes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState('monthly');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isTxModalOpen) return;
    if (editingTx) {
      setType(editingTx.type);
      setAmount(String(editingTx.amount));
      setDescription(editingTx.description);
      setCategory(editingTx.category);
      setDate(editingTx.date);
      setNotes(editingTx.notes || '');
      setIsRecurring(false);
      setFrequency('monthly');
    } else {
      setType('expense');
      setAmount('');
      setDescription('');
      setCategory('food');
      setDate(toDateString());
      setNotes('');
      setIsRecurring(false);
      setFrequency('monthly');
    }
    setErrors({});
  }, [isTxModalOpen, editingTx]);

  const categories = getCategoriesByType(type);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const validCategories = getCategoriesByType(nextType);
    if (!validCategories.some((c) => c.id === category)) {
      setCategory(validCategories[0].id);
    }
  };

  const validate = () => {
    const nextErrors = {};
    const numAmount = Number(amount);

    if (!description.trim() || description.trim().length < 2) {
      nextErrors.description = 'Enter a description of at least 2 characters.';
    }
    if (!amount || !Number.isFinite(numAmount) || numAmount <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than 0.';
    } else if (numAmount > 1000000000) {
      nextErrors.amount = 'Amount cannot exceed 1,000,000,000.';
    }
    if (!category) {
      nextErrors.category = 'Please choose a category.';
    }
    if (!date) {
      nextErrors.date = 'Please select a date.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      type,
      amount: Number(amount),
      description,
      category,
      date,
      notes,
    };

    if (isEditing) {
      updateTransaction(editingTx.id, payload);
    } else {
      addTransaction(payload, isRecurring ? { isRecurring: true, frequency } : null);
    }
    closeTransactionModal();
  };

  return (
    <Modal
      isOpen={isTxModalOpen}
      onClose={closeTransactionModal}
      title={isEditing ? 'Edit Transaction' : 'New Transaction'}
      subtitle={
        isEditing
          ? 'Update transaction details below.'
          : 'Record an income or expense entry (Shortcut: N).'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Animated Type Switcher */}
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Transaction Type
          </span>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-indigo-500/10 dark:bg-indigo-950/60 border border-indigo-400/25">
            {[
              { id: 'expense', label: 'Expense', activeColor: 'text-rose-600 dark:text-rose-400' },
              { id: 'income', label: 'Income', activeColor: 'text-emerald-600 dark:text-emerald-400' },
            ].map((item) => {
              const active = type === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTypeChange(item.id)}
                  className={`relative py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    active ? item.activeColor : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tx-type-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                      className="absolute inset-0 rounded-lg bg-indigo-500/20 dark:bg-indigo-500/25 border border-indigo-400/35 shadow-xs"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Amount & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="tx-amount"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
            >
              Amount ({currencySymbol})
            </label>
            <input
              id="tx-amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
              }}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'tx-amount-error' : undefined}
              className="input-control w-full h-10 px-3 rounded-xl text-sm tabular-nums"
            />
            {errors.amount && (
              <p id="tx-amount-error" className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {errors.amount}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="tx-date"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
            >
              Date
            </label>
            <input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
              }}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'tx-date-error' : undefined}
              className="input-control w-full h-10 px-3 rounded-xl text-sm"
            />
            {errors.date && (
              <p id="tx-date-error" className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {errors.date}
              </p>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="tx-description"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
          >
            Description
          </label>
          <input
            id="tx-description"
            type="text"
            maxLength={80}
            placeholder={type === 'expense' ? 'e.g., Fresh Basket Groceries' : 'e.g., Monthly Salary'}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
            }}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'tx-desc-error' : undefined}
            className="input-control w-full h-10 px-3 rounded-xl text-sm"
          />
          {errors.description && (
            <p id="tx-desc-error" className="text-xs text-rose-600 dark:text-rose-400 mt-1">
              {errors.description}
            </p>
          )}
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="tx-category"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
          >
            Category
          </label>
          <select
            id="tx-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-control w-full h-10 px-3 rounded-xl text-sm"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        {/* Notes */}
        <div>
          <label
            htmlFor="tx-notes"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
          >
            Notes <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            id="tx-notes"
            type="text"
            maxLength={140}
            placeholder="Add context or merchant details"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="input-control w-full h-10 px-3 rounded-xl text-sm"
          />
        </div>

        {/* Recurring option */}
        {!isEditing && (
          <div className="p-3.5 rounded-xl bg-indigo-500/8 dark:bg-indigo-950/50 border border-indigo-400/25 space-y-3">
            <label htmlFor="tx-recurring" className="flex items-center gap-2.5 cursor-pointer">
              <input
                id="tx-recurring"
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 border-slate-300 dark:border-slate-600"
              />
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                <Repeat className="w-4 h-4 text-indigo-500" />
                Repeat automatically (Recurring transaction)
              </span>
            </label>

            {isRecurring && (
              <div>
                <label
                  htmlFor="tx-frequency"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Frequency
                </label>
                <select
                  id="tx-frequency"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="input-control w-full h-9 px-3 rounded-lg text-sm"
                >
                  {RECURRING_FREQUENCIES.map((freq) => (
                    <option key={freq.value} value={freq.value}>
                      {freq.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={closeTransactionModal}>
            Cancel
          </Button>
          <Button type="submit">{isEditing ? 'Save Changes' : 'Add Transaction'}</Button>
        </div>
      </form>
    </Modal>
  );
}

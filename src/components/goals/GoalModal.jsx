import { useEffect, useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { getCurrencyConfig } from '../../utils/currency';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

const GOAL_COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#0ea5e9'];

export function GoalModal({ isOpen, editingGoal, onClose }) {
  const { addGoal, updateGoal, currency } = useFinance();
  const symbol = getCurrencyConfig(currency).symbol;
  const isEditing = Boolean(editingGoal);

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [color, setColor] = useState(GOAL_COLORS[0]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingGoal) {
      setName(editingGoal.name);
      setTargetAmount(String(editingGoal.targetAmount));
      setCurrentAmount(String(editingGoal.currentAmount));
      setDeadline(editingGoal.deadline || '');
      setColor(editingGoal.color || GOAL_COLORS[0]);
      setNotes(editingGoal.notes || '');
    } else {
      setName('');
      setTargetAmount('');
      setCurrentAmount('0');
      setDeadline('');
      setColor(GOAL_COLORS[0]);
      setNotes('');
    }
    setErrors({});
  }, [isOpen, editingGoal]);

  const validate = () => {
    const next = {};
    const target = Number(targetAmount);
    const current = Number(currentAmount || 0);

    if (!name.trim() || name.trim().length < 2) {
      next.name = 'Enter a goal name of at least 2 characters.';
    }
    if (!targetAmount || !Number.isFinite(target) || target <= 0) {
      next.targetAmount = 'Target amount must be greater than 0.';
    }
    if (!Number.isFinite(current) || current < 0) {
      next.currentAmount = 'Saved amount cannot be negative.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      name,
      targetAmount: Number(targetAmount),
      currentAmount: Number(currentAmount || 0),
      deadline,
      color,
      notes,
    };

    if (isEditing) {
      updateGoal(editingGoal.id, payload);
    } else {
      addGoal(payload);
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Savings Goal' : 'Create Savings Goal'}
      subtitle="Track milestones with visual progress rings."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="goal-name"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
          >
            Goal Name
          </label>
          <input
            id="goal-name"
            type="text"
            maxLength={60}
            placeholder="e.g., Emergency Reserve"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'goal-name-error' : undefined}
            className="input-control w-full h-10 px-3 rounded-xl text-sm"
          />
          {errors.name && (
            <p id="goal-name-error" className="text-xs text-rose-600 dark:text-rose-400 mt-1">
              {errors.name}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="goal-target"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
            >
              Target Amount ({symbol})
            </label>
            <input
              id="goal-target"
              type="number"
              min="1"
              step="100"
              placeholder="100000"
              value={targetAmount}
              onChange={(e) => {
                setTargetAmount(e.target.value);
                if (errors.targetAmount) setErrors((p) => ({ ...p, targetAmount: undefined }));
              }}
              aria-invalid={Boolean(errors.targetAmount)}
              aria-describedby={errors.targetAmount ? 'goal-target-error' : undefined}
              className="input-control w-full h-10 px-3 rounded-xl text-sm tabular-nums"
            />
            {errors.targetAmount && (
              <p id="goal-target-error" className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {errors.targetAmount}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="goal-current"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
            >
              Already Saved ({symbol})
            </label>
            <input
              id="goal-current"
              type="number"
              min="0"
              step="100"
              placeholder="0"
              value={currentAmount}
              onChange={(e) => {
                setCurrentAmount(e.target.value);
                if (errors.currentAmount) setErrors((p) => ({ ...p, currentAmount: undefined }));
              }}
              aria-invalid={Boolean(errors.currentAmount)}
              aria-describedby={errors.currentAmount ? 'goal-current-error' : undefined}
              className="input-control w-full h-10 px-3 rounded-xl text-sm tabular-nums"
            />
            {errors.currentAmount && (
              <p id="goal-current-error" className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {errors.currentAmount}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="goal-deadline"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
            >
              Target Date <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              id="goal-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="input-control w-full h-10 px-3 rounded-xl text-sm"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              Ring Color
            </span>
            <div className="flex items-center gap-2 h-10">
              {GOAL_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Select color ${c}`}
                  aria-pressed={color === c}
                  className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                    color === c ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110 dark:ring-offset-slate-900' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="goal-notes"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
          >
            Notes <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            id="goal-notes"
            type="text"
            maxLength={120}
            placeholder="Why this goal matters"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="input-control w-full h-10 px-3 rounded-xl text-sm"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{isEditing ? 'Save Goal' : 'Create Goal'}</Button>
        </div>
      </form>
    </Modal>
  );
}

import { Pause, Play, Repeat, Trash2 } from 'lucide-react';
import { getCategoryMeta } from '../../constants/categories';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils/currency';
import { formatDisplayDate } from '../../utils/date';
import { Amount } from '../ui/Amount';
import { Button } from '../ui/Button';
import { CategoryIcon } from '../ui/CategoryIcon';
import { EmptyState } from '../ui/EmptyState';

export function RecurringList() {
  const {
    recurringRules,
    currency,
    toggleRecurringRule,
    deleteRecurringRule,
    openTransactionModal,
  } = useFinance();

  if (recurringRules.length === 0) {
    return (
      <EmptyState
        icon={Repeat}
        title="No recurring schedules yet"
        description="Check 'Repeat automatically' when adding a transaction to automate rent, salary, or subscriptions."
        actionLabel="Create Recurring Transaction"
        onAction={() => openTransactionModal()}
      />
    );
  }

  return (
    <div className="space-y-3">
      {recurringRules.map((rule) => {
        const cat = getCategoryMeta(rule.category);
        return (
          <div
            key={rule.id}
            className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <CategoryIcon categoryId={rule.category} />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                    {rule.description}
                  </p>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                      rule.active
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-indigo-500/12 text-slate-700 dark:bg-indigo-400/15 dark:text-slate-300'
                    }`}
                  >
                    {rule.active ? rule.frequency : 'Paused'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {cat.label} • Starts {formatDisplayDate(rule.startDate)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              <span
                className={`text-sm font-bold ${
                  rule.type === 'income'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                <Amount value={rule.amount} prefix={rule.type === 'income' ? '+' : '-'} />
              </span>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleRecurringRule(rule.id)}
                  aria-label={rule.active ? `Pause ${rule.description}` : `Resume ${rule.description}`}
                >
                  {rule.active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{rule.active ? 'Pause' : 'Resume'}</span>
                </Button>

                <button
                  type="button"
                  onClick={() => deleteRecurringRule(rule.id)}
                  aria-label={`Delete recurring rule ${rule.description}`}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

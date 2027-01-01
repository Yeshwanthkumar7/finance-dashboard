import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil, PiggyBank } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../constants/categories';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import { formatMonthLabel, getMonthKey, shiftMonth } from '../utils/date';
import { BudgetEditModal } from '../components/budgets/BudgetEditModal';
import { Amount } from '../components/ui/Amount';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { Button } from '../components/ui/Button';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { GlassCard } from '../components/ui/GlassCard';
import { ProgressBar } from '../components/ui/ProgressBar';

export function BudgetsPage() {
  const { postedTransactions, budgets, currency } = useFinance();
  const currentMonth = getMonthKey(new Date());
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [editingCategory, setEditingCategory] = useState(null);

  const spentByCategory = useMemo(() => {
    const map = {};
    for (const tx of postedTransactions) {
      if (tx.type === 'expense' && getMonthKey(tx.date) === selectedMonth) {
        map[tx.category] = (map[tx.category] || 0) + (Number(tx.amount) || 0);
      }
    }
    return map;
  }, [postedTransactions, selectedMonth]);

  const rows = useMemo(() => {
    return EXPENSE_CATEGORIES.map((cat) => {
      const limit = Number(budgets[cat.id]) || 0;
      const spent = spentByCategory[cat.id] || 0;
      const percentage = limit > 0 ? (spent / limit) * 100 : 0;

      let status = 'normal';
      if (limit > 0) {
        if (percentage > 100) status = 'danger';
        else if (percentage >= 80) status = 'warning';
      }

      return {
        category: cat,
        limit,
        spent,
        percentage,
        status,
        remaining: limit - spent,
      };
    });
  }, [budgets, spentByCategory]);

  const summary = useMemo(() => {
    const totalBudgeted = rows.reduce((sum, r) => sum + r.limit, 0);
    const totalSpentOnBudgeted = rows.reduce(
      (sum, r) => (r.limit > 0 ? sum + r.spent : sum),
      0
    );
    const totalAllSpent = rows.reduce((sum, r) => sum + r.spent, 0);
    const overallPct = totalBudgeted > 0 ? (totalAllSpent / totalBudgeted) * 100 : 0;
    let overallStatus = 'normal';
    if (totalBudgeted > 0) {
      if (overallPct > 100) overallStatus = 'danger';
      else if (overallPct >= 80) overallStatus = 'warning';
    }

    return {
      totalBudgeted,
      totalAllSpent,
      totalSpentOnBudgeted,
      remaining: totalBudgeted - totalAllSpent,
      overallPct,
      overallStatus,
    };
  }, [rows]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Monthly Budgets
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Yellow warning at 80%, red alert above 100%.
          </p>
        </div>

        {/* Month Switcher */}
        <div className="inline-flex items-center gap-1 glass-card rounded-xl p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSelectedMonth((m) => shiftMonth(m, -1))}
            aria-label="Previous month"
            className="p-2 rounded-lg text-slate-700 hover:bg-indigo-500/14 dark:text-slate-300 dark:hover:bg-indigo-400/16 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 text-sm font-semibold text-slate-900 dark:text-slate-100 min-w-32 text-center">
            {formatMonthLabel(selectedMonth, 'long')}
          </span>
          <button
            type="button"
            onClick={() => setSelectedMonth((m) => shiftMonth(m, 1))}
            aria-label="Next month"
            className="p-2 rounded-lg text-slate-700 hover:bg-indigo-500/14 dark:text-slate-300 dark:hover:bg-indigo-400/16 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary Banner */}
      <GlassCard className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Monthly Limit
            </p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              <AnimatedNumber value={summary.totalBudgeted} currency={currency} />
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Spent in {formatMonthLabel(selectedMonth)}
            </p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              <AnimatedNumber value={summary.totalAllSpent} currency={currency} />
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {summary.remaining >= 0 ? 'Remaining Budget' : 'Over Budget'}
            </p>
            <p
              className={`text-2xl font-extrabold mt-1 ${
                summary.remaining >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              <AnimatedNumber value={Math.abs(summary.remaining)} currency={currency} />
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-slate-600 dark:text-slate-300">Overall Utilization</span>
            <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
              {summary.totalBudgeted > 0 ? `${summary.overallPct.toFixed(1)}%` : 'No limits set'}
            </span>
          </div>
          <ProgressBar
            percentage={summary.overallPct}
            status={summary.overallStatus}
            heightClass="h-3"
          />
        </div>
      </GlassCard>

      {/* Category Budget Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rows.map((row, idx) => {
          const { category, limit, spent, percentage, status, remaining } = row;

          const badgeClasses = {
            normal:
              'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
            warning:
              'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
            danger:
              'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
          };

          return (
            <GlassCard key={category.id} interactive delay={idx * 0.03} className="p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CategoryIcon categoryId={category.id} />
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {category.label}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {limit > 0 ? (
                        <>
                          <Amount value={spent} /> of <Amount value={limit} />
                        </>
                      ) : (
                        <>
                          <Amount value={spent} /> spent • No limit
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingCategory(category)}
                  aria-label={`Edit budget for ${category.label}`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{limit > 0 ? 'Edit' : 'Set'}</span>
                </Button>
              </div>

              {limit > 0 ? (
                <div className="space-y-2">
                  <ProgressBar percentage={percentage} status={status} />
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold tabular-nums ${badgeClasses[status]}`}
                    >
                      {percentage.toFixed(0)}% used
                      {status === 'warning' && ' • Warning'}
                      {status === 'danger' && ' • Over Limit'}
                    </span>

                    <span
                      className={`font-medium ${
                        remaining < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {remaining >= 0 ? (
                        <>
                          <Amount value={remaining} /> left
                        </>
                      ) : (
                        <>
                          <Amount value={Math.abs(remaining)} /> over
                        </>
                      )}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-indigo-500/8 dark:bg-indigo-950/45 border border-indigo-400/20 text-xs text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <PiggyBank className="w-3.5 h-3.5" />
                    No monthly limit configured
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingCategory(category)}
                    className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 cursor-pointer"
                  >
                    Set limit
                  </button>
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>

      <BudgetEditModal
        category={editingCategory}
        currentLimit={editingCategory ? Number(budgets[editingCategory.id]) || 0 : 0}
        onClose={() => setEditingCategory(null)}
      />
    </div>
  );
}

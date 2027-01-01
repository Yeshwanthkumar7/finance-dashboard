import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Pencil, Plus, PlusCircle, Target, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import { formatDisplayDate } from '../utils/date';
import { ContributeModal } from '../components/goals/ContributeModal';
import { GoalModal } from '../components/goals/GoalModal';
import { Amount } from '../components/ui/Amount';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { GlassCard } from '../components/ui/GlassCard';
import { ProgressRing } from '../components/ui/ProgressRing';

export function GoalsPage() {
  const { goals, currency, deleteGoal } = useFinance();
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [contributingGoal, setContributingGoal] = useState(null);

  const summary = useMemo(() => {
    const totalSaved = goals.reduce((s, g) => s + (Number(g.currentAmount) || 0), 0);
    const totalTarget = goals.reduce((s, g) => s + (Number(g.targetAmount) || 0), 0);
    const completedCount = goals.filter(
      (g) => g.targetAmount > 0 && g.currentAmount >= g.targetAmount
    ).length;
    return { totalSaved, totalTarget, completedCount };
  }, [goals]);

  const openCreateModal = () => {
    setEditingGoal(null);
    setIsGoalModalOpen(true);
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setIsGoalModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Savings Goals
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Build reserves, track milestones, and fund your priorities.
          </p>
        </div>

        <Button onClick={openCreateModal} className="self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          <span>New Goal</span>
        </Button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard delay={0.03} className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Saved
          </p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            <AnimatedNumber value={summary.totalSaved} currency={currency} />
          </p>
        </GlassCard>

        <GlassCard delay={0.06} className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Combined Target
          </p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            <AnimatedNumber value={summary.totalTarget} currency={currency} />
          </p>
        </GlassCard>

        <GlassCard delay={0.09} className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Completed Goals
          </p>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {summary.completedCount} / {goals.length}
          </p>
        </GlassCard>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No savings goals yet"
          description="Create your first savings target — an emergency fund, vacation, or major purchase."
          actionLabel="Create First Goal"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((goal, idx) => {
            const pct =
              goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
            const isCompleted = goal.targetAmount > 0 && goal.currentAmount >= goal.targetAmount;

            return (
              <GlassCard
                key={goal.id}
                interactive
                delay={idx * 0.04}
                className="p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <ProgressRing
                    percentage={pct}
                    size={90}
                    strokeWidth={8}
                    color={goal.color || '#6366f1'}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
                          {goal.name}
                        </h2>
                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" />
                            Target Reached
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(goal)}
                          aria-label={`Edit goal ${goal.name}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:text-indigo-400 dark:hover:bg-indigo-950/60 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteGoal(goal.id)}
                          aria-label={`Delete goal ${goal.name}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 space-y-1 text-xs">
                      <p className="text-slate-700 dark:text-slate-200 font-semibold">
                        <Amount value={goal.currentAmount} />{' '}
                        <span className="text-slate-400 font-normal">
                          / <Amount value={goal.targetAmount} />
                        </span>
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {isCompleted ? (
                          'Fully funded!'
                        ) : (
                          <>
                            <Amount value={remaining} /> remaining
                          </>
                        )}
                      </p>
                      {goal.deadline && (
                        <p className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 pt-0.5">
                          <Calendar className="w-3.5 h-3.5" />
                          Target: {formatDisplayDate(goal.deadline)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {goal.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200/70 dark:border-slate-800/70 pt-3">
                    {goal.notes}
                  </p>
                )}

                <div className="flex items-center justify-end">
                  <Button
                    variant={isCompleted ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => setContributingGoal(goal)}
                    className="w-full sm:w-auto"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add Money</span>
                  </Button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      <GoalModal
        isOpen={isGoalModalOpen}
        editingGoal={editingGoal}
        onClose={() => {
          setIsGoalModalOpen(false);
          setEditingGoal(null);
        }}
      />

      <ContributeModal
        goal={contributingGoal}
        onClose={() => setContributingGoal(null)}
      />
    </div>
  );
}

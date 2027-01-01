import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Flame,
  PiggyBank,
  Plus,
  Repeat,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getCategoryMeta } from '../constants/categories';
import { useFinance } from '../context/FinanceContext';
import { useReducedMotionPreference } from '../hooks/useReducedMotion';
import { formatCurrency } from '../utils/currency';
import {
  formatDisplayDate,
  formatMonthLabel,
  getLastNMonths,
  getMonthKey,
  shiftMonth,
} from '../utils/date';
import { Amount } from '../components/ui/Amount';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { Button, getButtonClasses } from '../components/ui/Button';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { EmptyState } from '../components/ui/EmptyState';
import { GlassCard } from '../components/ui/GlassCard';

function getTimeGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function ChartTooltip({ active, payload, label, currency, hideAmounts }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="glass-panel rounded-xl px-3.5 py-2.5 shadow-xl text-xs border border-slate-200/80 dark:border-slate-700/80">
      {label && (
        <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1.5 pb-1 border-b border-slate-200/60 dark:border-slate-800/80">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-5">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.payload?.color }}
              />
              {entry.name}
            </span>
            <span
              className={`font-semibold tabular-nums text-slate-900 dark:text-slate-100 ${
                hideAmounts ? 'money-blur' : ''
              }`}
            >
              {formatCurrency(entry.value, currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardPage() {
  const {
    postedTransactions,
    upcomingPayments,
    currency,
    hideAmounts,
    profile,
    openTransactionModal,
  } = useFinance();
  const prefersReduced = useReducedMotionPreference();

  const now = new Date();
  const currentMonthKey = getMonthKey(now);
  const prevMonthKey = shiftMonth(currentMonthKey, -1);

  const greetingText = getTimeGreeting(now);
  const greetingName = profile?.displayName?.trim() || 'there';
  const todayDisplay = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(now);

  const metrics = useMemo(() => {
    let totalIncomeAll = 0;
    let totalExpenseAll = 0;
    let monthIncome = 0;
    let monthExpense = 0;
    let prevIncome = 0;
    let prevExpense = 0;

    for (const tx of postedTransactions) {
      const amt = Number(tx.amount) || 0;
      const mKey = getMonthKey(tx.date);
      if (tx.type === 'income') {
        totalIncomeAll += amt;
        if (mKey === currentMonthKey) monthIncome += amt;
        if (mKey === prevMonthKey) prevIncome += amt;
      } else {
        totalExpenseAll += amt;
        if (mKey === currentMonthKey) monthExpense += amt;
        if (mKey === prevMonthKey) prevExpense += amt;
      }
    }

    const totalBalance = totalIncomeAll - totalExpenseAll;
    const netMonth = monthIncome - monthExpense;
    const savingsRate =
      monthIncome > 0 ? Math.max(-100, (netMonth / monthIncome) * 100) : 0;

    const incomeDelta =
      prevIncome > 0 ? ((monthIncome - prevIncome) / prevIncome) * 100 : null;
    const expenseDelta =
      prevExpense > 0 ? ((monthExpense - prevExpense) / prevExpense) * 100 : null;

    const cashflowTotal = monthIncome + monthExpense;
    const incomeShare = cashflowTotal > 0 ? (monthIncome / cashflowTotal) * 100 : 50;

    return {
      totalBalance,
      monthIncome,
      monthExpense,
      prevExpense,
      netMonth,
      savingsRate,
      incomeDelta,
      expenseDelta,
      incomeShare,
    };
  }, [postedTransactions, currentMonthKey, prevMonthKey]);

  const categoryDonutData = useMemo(() => {
    const totals = new Map();
    for (const tx of postedTransactions) {
      if (tx.type === 'expense' && getMonthKey(tx.date) === currentMonthKey) {
        totals.set(tx.category, (totals.get(tx.category) || 0) + (Number(tx.amount) || 0));
      }
    }

    return Array.from(totals.entries())
      .map(([catId, value]) => {
        const meta = getCategoryMeta(catId);
        return {
          id: catId,
          name: meta.label,
          value,
          color: meta.color,
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [postedTransactions, currentMonthKey]);

  const totalMonthDonut = useMemo(
    () => categoryDonutData.reduce((sum, item) => sum + item.value, 0),
    [categoryDonutData]
  );

  const topSpendingCategory = categoryDonutData[0] || null;
  const topCategoryShare =
    topSpendingCategory && totalMonthDonut > 0
      ? (topSpendingCategory.value / totalMonthDonut) * 100
      : 0;

  const sixMonthData = useMemo(() => {
    const months = getLastNMonths(6);
    const map = new Map(
      months.map((m) => [m.key, { month: m.label, fullLabel: m.fullLabel, Income: 0, Expenses: 0 }])
    );

    for (const tx of postedTransactions) {
      const bucket = map.get(getMonthKey(tx.date));
      if (!bucket) continue;
      if (tx.type === 'income') {
        bucket.Income += Number(tx.amount) || 0;
      } else {
        bucket.Expenses += Number(tx.amount) || 0;
      }
    }

    return Array.from(map.values());
  }, [postedTransactions]);

  const latestTransactions = useMemo(
    () => [...postedTransactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    [postedTransactions]
  );

  const upcomingBills = useMemo(
    () => upcomingPayments.slice(0, 4),
    [upcomingPayments]
  );

  const hasCurrentMonthActivity = metrics.monthIncome > 0 || metrics.monthExpense > 0;

  return (
    <div className="space-y-6">
      {/* Greeting & Date Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-50/90 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/60 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            <span>{todayDisplay}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white break-words">
            {greetingText},{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              {greetingName}
            </span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Net position, {formatMonthLabel(currentMonthKey, 'long')} insights, and upcoming bills.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
          <Link to="/reports" className={getButtonClasses({ variant: 'outline', size: 'md' })}>
            View Reports
          </Link>
          <Button onClick={() => openTransactionModal()} size="md">
            <Plus className="w-4 h-4" />
            <span>Record Entry</span>
            <kbd className="hidden sm:inline-block font-mono-tech ml-0.5 px-1.5 py-0.5 text-[10px] rounded bg-white/20 border border-white/25">
              N
            </kbd>
          </Button>
        </div>
      </div>

      {/* Asymmetric Bento Top Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Executive Balance Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 hero-vault-card rounded-2xl p-6 flex flex-col justify-between gap-6"
        >
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono-tech text-[11px] uppercase tracking-widest text-indigo-200/80">
                Cumulative Net Balance
              </p>
              <p className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-white mt-2">
                <AnimatedNumber value={metrics.totalBalance} currency={currency} />
              </p>
            </div>
            <span className="font-mono-tech px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 border border-white/15 text-indigo-100 shrink-0">
              {currency}
            </span>
          </div>

          <div className="relative z-10 space-y-2.5">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="text-indigo-200/85">
                {formatMonthLabel(currentMonthKey)} net cash flow
              </span>
              <span
                className={`font-semibold ${
                  metrics.netMonth >= 0 ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                <Amount
                  value={Math.abs(metrics.netMonth)}
                  prefix={metrics.netMonth >= 0 ? '+' : '-'}
                />
              </span>
            </div>

            <div className="h-2 rounded-full bg-white/12 overflow-hidden flex">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${metrics.incomeShare}%` }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-300"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${100 - metrics.incomeShare}%` }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="h-full bg-rose-400/85"
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-indigo-200/75">
              <span>
                In <Amount value={metrics.monthIncome} compact />
              </span>
              <span>
                Out <Amount value={metrics.monthExpense} compact />
              </span>
            </div>
          </div>
        </motion.div>

        {/* 3 Refined Metric Tiles */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <GlassCard interactive delay={0.04} className="p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Monthly Income
              </span>
              <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <ArrowDownLeft className="w-4 h-4" />
              </span>
            </div>

            <div>
              <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                <AnimatedNumber value={metrics.monthIncome} currency={currency} />
              </p>
              <div className="flex items-center justify-between gap-2 mt-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">vs last month</span>
                {metrics.incomeDelta !== null ? (
                  <span
                    className={`font-semibold tabular-nums px-1.5 py-0.5 rounded-md ${
                      metrics.incomeDelta >= 0
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                    }`}
                  >
                    {metrics.incomeDelta >= 0 ? '+' : ''}
                    {metrics.incomeDelta.toFixed(1)}%
                  </span>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </div>
            </div>
          </GlassCard>

          <GlassCard interactive delay={0.08} className="p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Monthly Expenses
              </span>
              <span className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>

            <div>
              <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                <AnimatedNumber value={metrics.monthExpense} currency={currency} />
              </p>
              <div className="flex items-center justify-between gap-2 mt-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">vs last month</span>
                {metrics.expenseDelta !== null ? (
                  <span
                    className={`font-semibold tabular-nums px-1.5 py-0.5 rounded-md ${
                      metrics.expenseDelta <= 0
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                    }`}
                  >
                    {metrics.expenseDelta >= 0 ? '+' : ''}
                    {metrics.expenseDelta.toFixed(1)}%
                  </span>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </div>
            </div>
          </GlassCard>

          <GlassCard interactive delay={0.12} className="p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Savings Rate
              </span>
              <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <PiggyBank className="w-4 h-4" />
              </span>
            </div>

            <div>
              <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                <AnimatedNumber value={metrics.savingsRate} type="percent" decimals={1} />
              </p>
              <div className="mt-2.5 space-y-1.5">
                <div className="h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(0, Math.min(metrics.savingsRate, 100))}%` }}
                    transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {metrics.savingsRate >= 20
                    ? 'Healthy savings pace'
                    : metrics.monthIncome > 0
                    ? 'Aim for 20%+ target'
                    : 'No income logged yet'}
                </p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Monthly Insights & Upcoming Bills Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Monthly Insights Card */}
        <GlassCard delay={0.13} className="lg:col-span-6 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Monthly Insights
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real-time highlights for {formatMonthLabel(currentMonthKey, 'long')}
              </p>
            </div>
            <span className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>

          {!hasCurrentMonthActivity ? (
            <div className="py-4 text-center space-y-2 rounded-xl bg-indigo-500/8 dark:bg-indigo-950/45 border border-indigo-400/20 px-4">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No activity this month yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Record income or expenses to unlock top category and month-over-month insights.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Top Spending Category */}
              <div className="p-3.5 rounded-xl bg-indigo-500/8 dark:bg-indigo-950/45 border border-indigo-400/20 space-y-2">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Top Spend
                  </span>
                  <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                </div>
                {topSpendingCategory ? (
                  <>
                    <div className="flex items-center gap-2 min-w-0">
                      <CategoryIcon categoryId={topSpendingCategory.id} size="sm" />
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {topSpendingCategory.name}
                      </p>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <Amount value={topSpendingCategory.value} className="font-semibold" />{' '}
                      <span className="text-slate-400">({topCategoryShare.toFixed(0)}%)</span>
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">No expenses yet</p>
                )}
              </div>

              {/* Change from Last Month */}
              <div className="p-3.5 rounded-xl bg-indigo-500/8 dark:bg-indigo-950/45 border border-indigo-400/20 space-y-2">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  vs Last Month
                </span>
                {metrics.expenseDelta !== null ? (
                  <>
                    <p
                      className={`text-lg font-extrabold tabular-nums ${
                        metrics.expenseDelta <= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {metrics.expenseDelta >= 0 ? '+' : ''}
                      {metrics.expenseDelta.toFixed(1)}%
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {metrics.expenseDelta <= 0 ? 'Lower spending than' : 'Higher spending than'}{' '}
                      {formatMonthLabel(prevMonthKey)}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">No baseline</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      No expenses in {formatMonthLabel(prevMonthKey)}
                    </p>
                  </>
                )}
              </div>

              {/* Savings Rate Highlight */}
              <div className="p-3.5 rounded-xl bg-indigo-500/8 dark:bg-indigo-950/45 border border-indigo-400/20 space-y-2">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Savings Rate
                </span>
                <p
                  className={`text-lg font-extrabold tabular-nums ${
                    metrics.savingsRate >= 20
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : metrics.savingsRate >= 0
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {metrics.savingsRate.toFixed(1)}%
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {metrics.monthIncome > 0 ? (
                    <>
                      Net{' '}
                      <Amount
                        value={Math.abs(metrics.netMonth)}
                        prefix={metrics.netMonth >= 0 ? '+' : '-'}
                        className="font-semibold text-slate-700 dark:text-slate-300"
                      />
                    </>
                  ) : (
                    'Add income to compute rate'
                  )}
                </p>
              </div>
            </div>
          )}
        </GlassCard>

        {/* Upcoming Bills Card */}
        <GlassCard delay={0.16} className="lg:col-span-6 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Upcoming Bills
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Next scheduled recurring payments
              </p>
            </div>
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 transition-colors shrink-0"
            >
              <span>Manage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {upcomingBills.length === 0 ? (
            <div className="py-4 text-center space-y-2 rounded-xl bg-indigo-500/8 dark:bg-indigo-950/45 border border-indigo-400/20 px-4">
              <div className="w-9 h-9 mx-auto rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <CalendarClock className="w-4 h-4" />
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No upcoming recurring bills
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enable &ldquo;Repeat automatically&rdquo; on an expense to track upcoming bills here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {upcomingBills.map((bill) => {
                const isUrgent = bill.daysUntilDue <= 3;
                const dueChip =
                  bill.daysUntilDue === 0
                    ? 'Due today'
                    : bill.daysUntilDue === 1
                    ? 'Tomorrow'
                    : `In ${bill.daysUntilDue}d`;

                return (
                  <div
                    key={bill.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CategoryIcon categoryId={bill.category} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {bill.description}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 capitalize truncate">
                          {formatDisplayDate(bill.dueDate)} • {bill.frequency}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          isUrgent
                            ? 'bg-amber-500/18 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-400/30'
                            : 'bg-indigo-500/12 text-slate-700 dark:bg-indigo-400/15 dark:text-slate-300'
                        }`}
                      >
                        {dueChip}
                      </span>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        <Amount value={bill.amount} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 6-Month Cash Flow */}
        <GlassCard delay={0.18} className="lg:col-span-7 p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                6-Month Cash Flow
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Income compared against monthly spending
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500" />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-cyan-400" />
                Expenses
              </span>
            </div>
          </div>

          {postedTransactions.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-8">
              <EmptyState
                icon={TrendingUp}
                title="No cash flow data yet"
                description="Add transactions to visualize your 6-month income and expense trends."
                actionLabel="Add Transaction"
                onAction={() => openTransactionModal()}
              />
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sixMonthData} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#818cf8" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0.85} />
                    </linearGradient>
                    <linearGradient id="expenseBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity={0.85} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="rgba(165, 180, 252, 0.16)"
                  />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: '#94a3b8' }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    tickFormatter={(val) =>
                      hideAmounts ? '••••' : formatCurrency(val, currency, { compact: true })
                    }
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(99, 102, 241, 0.06)' }}
                    content={<ChartTooltip currency={currency} hideAmounts={hideAmounts} />}
                  />
                  <Bar
                    dataKey="Income"
                    fill="url(#incomeBarGrad)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                    isAnimationActive={!prefersReduced}
                    animationDuration={350}
                  />
                  <Bar
                    dataKey="Expenses"
                    fill="url(#expenseBarGrad)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                    isAnimationActive={!prefersReduced}
                    animationDuration={350}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>

        {/* Category Donut Chart */}
        <GlassCard delay={0.2} className="lg:col-span-5 p-5 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Category Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {formatMonthLabel(currentMonthKey, 'long')} spending allocation
            </p>
          </div>

          {categoryDonutData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-8">
              <EmptyState
                icon={PiggyBank}
                title="No expenses this month"
                description="Expenses recorded this month will appear in your category breakdown."
                actionLabel="Record Expense"
                onAction={() => openTransactionModal()}
              />
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between gap-4">
              <div className="h-52 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryDonutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius="64%"
                      outerRadius="88%"
                      paddingAngle={2.5}
                      stroke="none"
                      isAnimationActive={!prefersReduced}
                      animationDuration={350}
                    >
                      {categoryDonutData.map((entry) => (
                        <Cell key={entry.id} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={<ChartTooltip currency={currency} hideAmounts={hideAmounts} />}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Total
                  </span>
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                    <Amount value={totalMonthDonut} compact />
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                {categoryDonutData.slice(0, 5).map((item) => {
                  const pct = totalMonthDonut > 0 ? (item.value / totalMonthDonut) * 100 : 0;
                  return (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                            {item.name}
                          </span>
                        </span>
                        <span className="text-slate-900 dark:text-slate-100 font-semibold shrink-0">
                          <Amount value={item.value} />{' '}
                          <span className="text-slate-400 font-normal">({pct.toFixed(0)}%)</span>
                        </span>
                      </div>
                      <div className="h-1 rounded-full bg-indigo-500/15 dark:bg-indigo-950/70 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Latest 5 Transactions */}
      <GlassCard delay={0.22} className="p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Activity
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your 5 latest ledger entries
            </p>
          </div>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/60 transition-colors"
          >
            <span>Open Ledger</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {latestTransactions.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No transactions recorded"
            description="Add your first income or expense to start tracking your finances."
            actionLabel="Add Transaction"
            onAction={() => openTransactionModal()}
          />
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {latestTransactions.map((tx) => {
              const cat = getCategoryMeta(tx.category);
              const isIncome = tx.type === 'income';
              return (
                <div
                  key={tx.id}
                  className="py-3 -mx-2 px-2 rounded-xl hover:bg-indigo-500/10 dark:hover:bg-indigo-400/10 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon categoryId={tx.category} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {tx.description}
                        </p>
                        {tx.recurringId && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 text-[10px] font-medium shrink-0">
                            <Repeat className="w-2.5 h-2.5" />
                            Auto
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {cat.label} • {formatDisplayDate(tx.date)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-sm font-bold shrink-0 ${
                      isIncome
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <Amount value={tx.amount} prefix={isIncome ? '+' : '-'} />
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>
    </div>
  );
}

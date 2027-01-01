import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Download, TrendingDown, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getCategoryMeta } from '../constants/categories';
import { useFinance } from '../context/FinanceContext';
import { useToast } from '../context/ToastContext';
import { useReducedMotionPreference } from '../hooks/useReducedMotion';
import { formatCurrency } from '../utils/currency';
import { formatMonthLabel, getLastNMonths, getMonthKey, shiftMonth } from '../utils/date';
import { exportTransactionsToCsv } from '../utils/export';
import { Amount } from '../components/ui/Amount';
import { Button } from '../components/ui/Button';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { EmptyState } from '../components/ui/EmptyState';
import { GlassCard } from '../components/ui/GlassCard';

function ReportTooltip({ active, payload, label, currency, hideAmounts }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="glass-panel rounded-xl px-3.5 py-2.5 shadow-xl text-xs border border-slate-200/80 dark:border-slate-700/80">
      {label && (
        <p className="font-semibold text-slate-900 dark:text-white mb-1.5 pb-1 border-b border-slate-200/60 dark:border-slate-800/80">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.payload?.color }}
              />
              {entry.name}
            </span>
            <span
              className={`font-semibold tabular-nums text-slate-900 dark:text-white ${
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

export function ReportsPage() {
  const { postedTransactions, currency, hideAmounts, openTransactionModal } = useFinance();
  const { addToast } = useToast();
  const prefersReduced = useReducedMotionPreference();

  const currentMonth = getMonthKey(new Date());
  const [period, setPeriod] = useState('6m'); // '1m' | '3m' | '6m' | 'all'
  const [monthA, setMonthA] = useState(currentMonth);
  const [monthB, setMonthB] = useState(shiftMonth(currentMonth, -1));

  const availableMonths = useMemo(() => {
    const set = new Set(getLastNMonths(12).map((m) => m.key));
    for (const tx of postedTransactions) {
      set.add(getMonthKey(tx.date));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [postedTransactions]);

  const periodTransactions = useMemo(() => {
    if (period === 'all') return postedTransactions;
    const count = period === '1m' ? 1 : period === '3m' ? 3 : 6;
    const allowed = new Set(getLastNMonths(count).map((m) => m.key));
    return postedTransactions.filter((tx) => allowed.has(getMonthKey(tx.date)));
  }, [postedTransactions, period]);

  const monthlyTrend = useMemo(() => {
    const months = getLastNMonths(6);
    const map = new Map(
      months.map((m) => [
        m.key,
        { month: m.label, fullLabel: m.fullLabel, Income: 0, Expenses: 0, Net: 0 },
      ])
    );

    for (const tx of postedTransactions) {
      const entry = map.get(getMonthKey(tx.date));
      if (!entry) continue;
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') entry.Income += amt;
      else entry.Expenses += amt;
      entry.Net = entry.Income - entry.Expenses;
    }

    return Array.from(map.values());
  }, [postedTransactions]);

  const comparison = useMemo(() => {
    const summarize = (monthKey) => {
      let income = 0;
      let expense = 0;
      for (const tx of postedTransactions) {
        if (getMonthKey(tx.date) !== monthKey) continue;
        const amt = Number(tx.amount) || 0;
        if (tx.type === 'income') income += amt;
        else expense += amt;
      }
      return { income, expense, net: income - expense };
    };

    const a = summarize(monthA);
    const b = summarize(monthB);

    const calcDelta = (curr, prev) => {
      if (prev === 0) return null;
      return ((curr - prev) / Math.abs(prev)) * 100;
    };

    return {
      a,
      b,
      incomeDelta: calcDelta(a.income, b.income),
      expenseDelta: calcDelta(a.expense, b.expense),
      netDelta: calcDelta(a.net, b.net),
    };
  }, [postedTransactions, monthA, monthB]);

  const topCategories = useMemo(() => {
    const map = new Map();
    let totalSpent = 0;

    for (const tx of periodTransactions) {
      if (tx.type !== 'expense') continue;
      const amt = Number(tx.amount) || 0;
      totalSpent += amt;
      const existing = map.get(tx.category) || { amount: 0, count: 0 };
      map.set(tx.category, { amount: existing.amount + amt, count: existing.count + 1 });
    }

    return Array.from(map.entries())
      .map(([catId, stats]) => {
        const meta = getCategoryMeta(catId);
        return {
          id: catId,
          name: meta.label,
          color: meta.color,
          amount: stats.amount,
          count: stats.count,
          share: totalSpent > 0 ? (stats.amount / totalSpent) * 100 : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [periodTransactions]);

  const handleExportCsv = () => {
    if (periodTransactions.length === 0) {
      addToast({
        title: 'Nothing to export',
        message: 'There are no transactions in the selected period.',
        type: 'warning',
      });
      return;
    }
    exportTransactionsToCsv(periodTransactions, currency);
    addToast({
      title: 'CSV exported',
      message: `Downloaded ${periodTransactions.length} transactions.`,
      type: 'success',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Financial Reports
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Compare monthly performance, inspect top categories, and export CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-indigo-500/12 dark:bg-indigo-950/60 border border-indigo-400/25 gap-0.5">
            {[
              { id: '1m', label: '1M' },
              { id: '3m', label: '3M' },
              { id: '6m', label: '6M' },
              { id: 'all', label: 'All' },
            ].map((opt) => {
              const active = period === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPeriod(opt.id)}
                  className={`relative px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="report-period-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-indigo-500/22 dark:bg-indigo-500/28 border border-indigo-400/40 shadow-[0_0_14px_-4px_rgba(99,102,241,0.4)] backdrop-blur-md"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <Button variant="outline" onClick={handleExportCsv}>
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {postedTransactions.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No data for reports yet"
          description="Add transactions to unlock monthly comparisons, category rankings, and CSV exports."
          actionLabel="Add Transaction"
          onAction={() => openTransactionModal()}
        />
      ) : (
        <>
          {/* Month-over-Month Comparison */}
          <GlassCard className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Monthly Comparison
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Compare any two months side by side
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div>
                  <label htmlFor="report-month-a" className="sr-only">
                    Primary Month
                  </label>
                  <select
                    id="report-month-a"
                    value={monthA}
                    onChange={(e) => setMonthA(e.target.value)}
                    className="input-control h-9 px-3 rounded-xl text-xs font-medium"
                  >
                    {availableMonths.map((m) => (
                      <option key={m} value={m}>
                        {formatMonthLabel(m)}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="text-xs font-semibold text-slate-400">vs</span>
                <div>
                  <label htmlFor="report-month-b" className="sr-only">
                    Comparison Month
                  </label>
                  <select
                    id="report-month-b"
                    value={monthB}
                    onChange={(e) => setMonthB(e.target.value)}
                    className="input-control h-9 px-3 rounded-xl text-xs font-medium"
                  >
                    {availableMonths.map((m) => (
                      <option key={m} value={m}>
                        {formatMonthLabel(m)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  title: 'Income',
                  valA: comparison.a.income,
                  valB: comparison.b.income,
                  delta: comparison.incomeDelta,
                  goodWhenUp: true,
                },
                {
                  title: 'Expenses',
                  valA: comparison.a.expense,
                  valB: comparison.b.expense,
                  delta: comparison.expenseDelta,
                  goodWhenUp: false,
                },
                {
                  title: 'Net Savings',
                  valA: comparison.a.net,
                  valB: comparison.b.net,
                  delta: comparison.netDelta,
                  goodWhenUp: true,
                },
              ].map((item) => {
                const hasDelta = item.delta !== null;
                const isGood = item.goodWhenUp ? item.delta >= 0 : item.delta <= 0;
                return (
                  <div
                    key={item.title}
                    className="p-4 rounded-xl bg-indigo-500/8 dark:bg-indigo-950/45 border border-indigo-400/20 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {item.title}
                      </span>
                      {hasDelta && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                            isGood
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          }`}
                        >
                          {item.delta >= 0 ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : (
                            <TrendingDown className="w-3 h-3" />
                          )}
                          {item.delta >= 0 ? '+' : ''}
                          {item.delta.toFixed(1)}%
                        </span>
                      )}
                    </div>

                    <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                      <Amount value={item.valA} />
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatMonthLabel(monthB)}: <Amount value={item.valB} />
                    </p>
                  </div>
                );
              })}
            </div>
          </GlassCard>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <GlassCard className="lg:col-span-7 p-5">
              <div className="mb-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  6-Month Net Cash Flow Trend
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Income, expenses, and net savings trajectory
                </p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTrend} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(148, 163, 184, 0.2)"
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
                      content={<ReportTooltip currency={currency} hideAmounts={hideAmounts} />}
                    />
                    <Area
                      type="monotone"
                      dataKey="Income"
                      stroke="#6366f1"
                      strokeWidth={2}
                      fill="url(#incomeGrad)"
                      isAnimationActive={!prefersReduced}
                      animationDuration={350}
                    />
                    <Area
                      type="monotone"
                      dataKey="Expenses"
                      stroke="#f43f5e"
                      strokeWidth={2}
                      fillOpacity={0}
                      isAnimationActive={!prefersReduced}
                      animationDuration={350}
                    />
                    <Area
                      type="monotone"
                      dataKey="Net"
                      stroke="#10b981"
                      strokeWidth={2}
                      fill="url(#netGrad)"
                      isAnimationActive={!prefersReduced}
                      animationDuration={350}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="lg:col-span-5 p-5 flex flex-col">
              <div className="mb-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Top Spending Categories
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ranked expense breakdown for selected period
                </p>
              </div>

              {topCategories.length === 0 ? (
                <div className="flex-1 flex items-center justify-center py-8 text-sm text-slate-500 dark:text-slate-400">
                  No expenses recorded in this period.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={topCategories.slice(0, 5)}
                        layout="vertical"
                        margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
                      >
                        <XAxis type="number" hide />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={110}
                          tickLine={false}
                          axisLine={false}
                          tick={{ fontSize: 11, fill: '#94a3b8' }}
                        />
                        <Tooltip
                          content={<ReportTooltip currency={currency} hideAmounts={hideAmounts} />}
                        />
                        <Bar
                          dataKey="amount"
                          name="Spent"
                          radius={[0, 6, 6, 0]}
                          maxBarSize={18}
                          isAnimationActive={!prefersReduced}
                          animationDuration={350}
                        >
                          {topCategories.slice(0, 5).map((entry) => (
                            <Cell key={entry.id} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-2.5">
                    {topCategories.slice(0, 6).map((cat) => (
                      <div key={cat.id} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CategoryIcon categoryId={cat.id} size="sm" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {cat.name}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {cat.count} {cat.count === 1 ? 'entry' : 'entries'} • {cat.share.toFixed(1)}%
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 shrink-0">
                          <Amount value={cat.amount} />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </GlassCard>
          </div>
        </>
      )}
    </div>
  );
}

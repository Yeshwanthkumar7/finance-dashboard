import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Repeat,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { ALL_CATEGORIES, getCategoryMeta } from '../constants/categories';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import { formatDisplayDate, toDateString } from '../utils/date';
import { RecurringList } from '../components/transactions/RecurringList';
import { Amount } from '../components/ui/Amount';
import { Button } from '../components/ui/Button';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { EmptyState } from '../components/ui/EmptyState';
import { GlassCard } from '../components/ui/GlassCard';

const PAGE_SIZE = 10;

export function TransactionsPage() {
  const {
    transactions,
    recurringRules,
    currency,
    openTransactionModal,
    deleteTransaction,
  } = useFinance();

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'recurring'
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date_desc');
  const [currentPage, setCurrentPage] = useState(1);

  const hasActiveFilters =
    search.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    startDate !== '' ||
    endDate !== '';

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setStartDate('');
    setEndDate('');
    setSortBy('date_desc');
    setCurrentPage(1);
  };

  const filteredAndSorted = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (startDate && tx.date < startDate) return false;
      if (endDate && tx.date > endDate) return false;

      if (query) {
        const catLabel = getCategoryMeta(tx.category).label.toLowerCase();
        const matchesDesc = tx.description.toLowerCase().includes(query);
        const matchesNotes = (tx.notes || '').toLowerCase().includes(query);
        const matchesCat = catLabel.includes(query);
        if (!matchesDesc && !matchesNotes && !matchesCat) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'date_asc':
          return a.date.localeCompare(b.date);
        case 'amount_desc':
          return Number(b.amount) - Number(a.amount);
        case 'amount_asc':
          return Number(a.amount) - Number(b.amount);
        case 'name_asc':
          return a.description.localeCompare(b.description);
        case 'date_desc':
        default:
          return b.date.localeCompare(a.date);
      }
    });
  }, [transactions, search, typeFilter, categoryFilter, startDate, endDate, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginated = useMemo(() => {
    const startIdx = (currentPage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredAndSorted, currentPage]);

  const todayStr = toDateString(new Date());

  const summaryTotals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredAndSorted) {
      if (tx.date > todayStr) continue;
      if (tx.type === 'income') income += Number(tx.amount) || 0;
      else expense += Number(tx.amount) || 0;
    }
    return { income, expense, net: income - expense };
  }, [filteredAndSorted, todayStr]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Transactions
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Search, filter, sort, and manage recurring ledger schedules.
          </p>
        </div>

        <Button onClick={() => openTransactionModal()} className="self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          <span>New Entry</span>
        </Button>
      </div>

      {/* Animated Segmented Tabs */}
      <div className="inline-flex p-1 rounded-xl bg-indigo-500/12 dark:bg-indigo-950/60 border border-indigo-400/25 gap-1">
        {[
          { id: 'all', label: `Ledger (${transactions.length})`, icon: null },
          { id: 'recurring', label: `Recurring (${recurringRules.length})`, icon: Repeat },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                isSelected
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="tx-tab-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-indigo-500/22 dark:bg-indigo-500/28 border border-indigo-400/40 shadow-[0_0_16px_-4px_rgba(99,102,241,0.4)] backdrop-blur-md"
                  aria-hidden="true"
                />
              )}
              {Icon && <Icon className="relative z-10 w-3.5 h-3.5" />}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'recurring' ? (
        <RecurringList />
      ) : (
        <>
          {/* Filters Card */}
          <GlassCard className="p-4 space-y-3.5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Search */}
              <div className="md:col-span-5">
                <label
                  htmlFor="tx-search"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Search
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="tx-search"
                    type="search"
                    placeholder="Description, category, or note..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="input-control w-full h-10 pl-9 pr-3 rounded-xl text-sm"
                  />
                </div>
              </div>

              {/* Type */}
              <div className="md:col-span-2">
                <label
                  htmlFor="tx-filter-type"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Type
                </label>
                <select
                  id="tx-filter-type"
                  value={typeFilter}
                  onChange={(e) => {
                    setTypeFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="input-control w-full h-10 px-3 rounded-xl text-sm"
                >
                  <option value="all">All Types</option>
                  <option value="expense">Expenses</option>
                  <option value="income">Income</option>
                </select>
              </div>

              {/* Category */}
              <div className="md:col-span-3">
                <label
                  htmlFor="tx-filter-category"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Category
                </label>
                <select
                  id="tx-filter-category"
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="input-control w-full h-10 px-3 rounded-xl text-sm"
                >
                  <option value="all">All Categories</option>
                  {ALL_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort */}
              <div className="md:col-span-2">
                <label
                  htmlFor="tx-sort"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Sort By
                </label>
                <select
                  id="tx-sort"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="input-control w-full h-10 px-3 rounded-xl text-sm"
                >
                  <option value="date_desc">Newest First</option>
                  <option value="date_asc">Oldest First</option>
                  <option value="amount_desc">Highest Amount</option>
                  <option value="amount_asc">Lowest Amount</option>
                  <option value="name_asc">Name (A–Z)</option>
                </select>
              </div>
            </div>

            {/* Date Range + Summary */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
              <div className="grid grid-cols-2 gap-3 sm:w-auto">
                <div>
                  <label
                    htmlFor="tx-start-date"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                  >
                    From Date
                  </label>
                  <input
                    id="tx-start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="input-control w-full h-9 px-2.5 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label
                    htmlFor="tx-end-date"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                  >
                    To Date
                  </label>
                  <input
                    id="tx-end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="input-control w-full h-9 px-2.5 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/50 text-slate-600 dark:text-slate-300">
                  Inflow:{' '}
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    <Amount value={summaryTotals.income} />
                  </strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-rose-50/80 dark:bg-rose-950/50 text-slate-600 dark:text-slate-300">
                  Outflow:{' '}
                  <strong className="text-rose-700 dark:text-rose-400">
                    <Amount value={summaryTotals.expense} />
                  </strong>
                </span>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={resetFilters}>
                    <RotateCcw className="w-3.5 h-3.5" />
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </GlassCard>

          {/* List / Empty State */}
          {transactions.length === 0 ? (
            <EmptyState
              icon={ArrowLeftRight}
              title="No transactions yet"
              description="Start recording your daily income and expenses to see them organized here."
              actionLabel="Add First Transaction"
              onAction={() => openTransactionModal()}
            />
          ) : filteredAndSorted.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching transactions"
              description="Try adjusting your search query, category, or date range."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          ) : (
            <GlassCard className="overflow-hidden">
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-indigo-400/20 bg-indigo-500/8 dark:bg-indigo-950/45 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-5">Transaction</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                    {paginated.map((tx) => {
                      const cat = getCategoryMeta(tx.category);
                      const isIncome = tx.type === 'income';
                      return (
                        <tr
                          key={tx.id}
                          className="group hover:bg-indigo-500/8 dark:hover:bg-indigo-400/10 transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <CategoryIcon categoryId={tx.category} size="sm" />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                    {tx.description}
                                  </span>
                                  {tx.date > todayStr && (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-400/30 text-[10px] font-medium">
                                      Upcoming
                                    </span>
                                  )}
                                  {tx.recurringId && (
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 text-[10px] font-medium">
                                      <Repeat className="w-2.5 h-2.5" />
                                      Auto
                                    </span>
                                  )}
                                </div>
                                {tx.notes && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">
                                    {tx.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                            {cat.label}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {formatDisplayDate(tx.date)}
                          </td>
                          <td
                            className={`py-3.5 px-4 text-sm font-bold text-right whitespace-nowrap ${
                              isIncome
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            <Amount value={tx.amount} prefix={isIncome ? '+' : '-'} />
                          </td>
                          <td className="py-3.5 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openTransactionModal(tx)}
                                aria-label={`Edit ${tx.description}`}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-indigo-950/60 transition-colors cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteTransaction(tx.id)}
                                aria-label={`Delete ${tx.description}`}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card Rows */}
              <div className="lg:hidden divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {paginated.map((tx) => {
                  const cat = getCategoryMeta(tx.category);
                  const isIncome = tx.type === 'income';
                  return (
                    <div key={tx.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CategoryIcon categoryId={tx.category} size="sm" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {tx.description}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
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

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-2 min-w-0">
                          {tx.date > todayStr && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-400/30 text-[10px] font-medium">
                              Upcoming
                            </span>
                          )}
                          {tx.recurringId && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 text-[10px] font-medium">
                              <Repeat className="w-2.5 h-2.5" />
                              Recurring
                            </span>
                          )}
                          {tx.notes && (
                            <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {tx.notes}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openTransactionModal(tx)}
                            aria-label={`Edit ${tx.description}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-indigo-950/60 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTransaction(tx.id)}
                            aria-label={`Delete ${tx.description}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/60 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              <div className="px-4 sm:px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Showing{' '}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {(currentPage - 1) * PAGE_SIZE + 1}
                  </span>
                  –
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {Math.min(currentPage * PAGE_SIZE, filteredAndSorted.length)}
                  </span>{' '}
                  of{' '}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {filteredAndSorted.length}
                  </span>
                </p>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Prev</span>
                  </Button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                      .filter(
                        (page) =>
                          page === 1 ||
                          page === totalPages ||
                          Math.abs(page - currentPage) <= 1
                      )
                      .map((page, idx, arr) => {
                        const prev = arr[idx - 1];
                        const showEllipsis = prev && page - prev > 1;
                        return (
                          <span key={page} className="inline-flex items-center gap-1">
                            {showEllipsis && (
                              <span className="px-1.5 text-xs text-slate-400">…</span>
                            )}
                            <button
                              type="button"
                              onClick={() => setCurrentPage(page)}
                              aria-current={currentPage === page ? 'page' : undefined}
                              className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                currentPage === page
                                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                                  : 'text-slate-700 hover:bg-indigo-500/14 dark:text-slate-300 dark:hover:bg-indigo-400/16'
                              }`}
                            >
                              {page}
                            </button>
                          </span>
                        );
                      })}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </GlassCard>
          )}
        </>
      )}
    </div>
  );
}

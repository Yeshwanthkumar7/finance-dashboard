import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { EXPENSE_CATEGORIES } from '../constants/categories';
import { createEmptyData, createSampleData } from '../constants/sampleData';
import { db, getFirebaseErrorMessage } from '../lib/firebase';
import { getMonthKey, toDateString } from '../utils/date';
import {
  generateDueRecurringTransactions,
  getDaysBetweenDates,
  getUpcomingRecurringBills,
} from '../utils/recurring';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const FinanceContext = createContext(null);

function sanitizeForFirestore(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeUserDoc(raw, firebaseUser) {
  const fallbackName =
    firebaseUser?.displayName?.trim() ||
    firebaseUser?.email?.split('@')[0] ||
    'Account';

  const recurringRules = Array.isArray(raw?.recurringRules) ? raw.recurringRules : [];
  const rawTransactions = Array.isArray(raw?.transactions) ? raw.transactions : [];
  const { newTransactions, hasChanges } = generateDueRecurringTransactions(
    recurringRules,
    rawTransactions,
    toDateString(new Date())
  );

  const transactions = hasChanges
    ? [...newTransactions, ...rawTransactions].sort((a, b) => b.date.localeCompare(a.date))
    : rawTransactions;

  const displayName =
    typeof raw?.profile?.displayName === 'string' && raw.profile.displayName.trim()
      ? raw.profile.displayName.trim()
      : fallbackName;

  return {
    hasRecurringUpdates: hasChanges,
    data: {
      version: 1,
      initialized: true,
      transactions,
      budgets: raw?.budgets && typeof raw.budgets === 'object' ? raw.budgets : createEmptyData().budgets,
      goals: Array.isArray(raw?.goals) ? raw.goals : [],
      recurringRules,
      profile: {
        displayName,
        avatarColor:
          typeof raw?.profile?.avatarColor === 'string' ? raw.profile.avatarColor : '#6366f1',
      },
      settings: {
        theme:
          raw?.settings?.themeVersion === 2
            ? raw?.settings?.theme === 'light'
              ? 'light'
              : 'dark'
            : 'dark',
        themeVersion: 2,
        currency: raw?.settings?.currency || 'INR',
        hideAmounts: Boolean(raw?.settings?.hideAmounts),
      },
    },
  };
}

export function FinanceProvider({ children }) {
  const { user, syncAuthDisplayName } = useAuth();
  const { addToast } = useToast();

  const [state, setState] = useState(() => createEmptyData());
  const [dataLoading, setDataLoading] = useState(false);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [dismissedAlertIds, setDismissedAlertIds] = useState([]);
  const activeUidRef = useRef(null);

  // Sync dark/light class with document root (dark navy-violet default when logged out)
  useEffect(() => {
    const root = document.documentElement;
    if (!user || state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [user, state.settings.theme]);

  const persistState = useCallback(
    async (uid, nextState) => {
      if (!db || !uid) return;
      try {
        const userRef = doc(db, 'users', uid);
        const cleanPayload = sanitizeForFirestore({
          version: nextState.version ?? 1,
          initialized: true,
          transactions: nextState.transactions || [],
          budgets: nextState.budgets || {},
          goals: nextState.goals || [],
          recurringRules: nextState.recurringRules || [],
          profile: nextState.profile || { displayName: '', avatarColor: '#6366f1' },
          settings: nextState.settings || {
            theme: 'dark',
            themeVersion: 2,
            currency: 'INR',
            hideAmounts: false,
          },
        });
        await setDoc(
          userRef,
          {
            ...cleanPayload,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (error) {
        addToast({
          title: 'Sync failed',
          message: getFirebaseErrorMessage(error),
          type: 'error',
        });
      }
    },
    [addToast]
  );

  // Subscribe to Firestore users/{uid} document when authenticated
  useEffect(() => {
    if (!user?.uid || !db) {
      activeUidRef.current = null;
      setState(createEmptyData());
      setDataLoading(false);
      setDismissedAlertIds([]);
      setIsTxModalOpen(false);
      setEditingTx(null);
      return undefined;
    }

    activeUidRef.current = user.uid;
    setDataLoading(true);
    const userRef = doc(db, 'users', user.uid);

    const unsubscribe = onSnapshot(
      userRef,
      (snapshot) => {
        if (activeUidRef.current !== user.uid) return;

        if (!snapshot.exists()) {
          const initialName =
            user.displayName?.trim() || user.email?.split('@')[0] || 'Account';
          const empty = createEmptyData(
            { theme: 'dark', themeVersion: 2, currency: 'INR', hideAmounts: false },
            { displayName: initialName, avatarColor: '#6366f1' }
          );
          setState(empty);
          setDataLoading(false);
          setDoc(
            userRef,
            {
              ...sanitizeForFirestore(empty),
              email: user.email || '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          ).catch(() => {});
          return;
        }

        const raw = snapshot.data();
        const { data, hasRecurringUpdates } = normalizeUserDoc(raw, user);
        setState(data);
        setDataLoading(false);

        if (hasRecurringUpdates || raw?.settings?.themeVersion !== 2) {
          persistState(user.uid, data);
        }
      },
      (error) => {
        setDataLoading(false);
        addToast({
          title: 'Could not load cloud data',
          message: getFirebaseErrorMessage(error),
          type: 'error',
        });
      }
    );

    return () => unsubscribe();
  }, [user, persistState, addToast]);

  const commitStateUpdate = useCallback(
    (updater) => {
      setState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (user?.uid) {
          persistState(user.uid, next);
        }
        return next;
      });
    },
    [user?.uid, persistState]
  );

  const openTransactionModal = useCallback((tx = null) => {
    setEditingTx(tx);
    setIsTxModalOpen(true);
  }, []);

  const closeTransactionModal = useCallback(() => {
    setIsTxModalOpen(false);
    setEditingTx(null);
  }, []);

  const addTransaction = useCallback(
    (txInput, recurringConfig = null) => {
      if (recurringConfig?.isRecurring) {
        const ruleId = `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const newRule = {
          id: ruleId,
          description: txInput.description.trim(),
          amount: Number(txInput.amount),
          type: txInput.type,
          category: txInput.category,
          frequency: recurringConfig.frequency || 'monthly',
          startDate: txInput.date,
          active: true,
          notes: txInput.notes?.trim() || '',
        };

        commitStateUpdate((prev) => {
          const nextRules = [newRule, ...prev.recurringRules];
          const { newTransactions } = generateDueRecurringTransactions(
            [newRule],
            prev.transactions,
            toDateString(new Date())
          );
          const nextTransactions = [...newTransactions, ...prev.transactions].sort((a, b) =>
            b.date.localeCompare(a.date)
          );
          return {
            ...prev,
            recurringRules: nextRules,
            transactions: nextTransactions,
          };
        });

        addToast({
          title: 'Recurring transaction created',
          message: `"${newRule.description}" scheduled (${newRule.frequency}).`,
          type: 'success',
        });
        return;
      }

      const newTx = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        description: txInput.description.trim(),
        amount: Number(txInput.amount),
        type: txInput.type,
        category: txInput.category,
        date: txInput.date,
        notes: txInput.notes?.trim() || '',
      };

      commitStateUpdate((prev) => ({
        ...prev,
        transactions: [newTx, ...prev.transactions].sort((a, b) => b.date.localeCompare(a.date)),
      }));

      addToast({
        title: 'Transaction added',
        message: `${newTx.description} has been recorded.`,
        type: 'success',
      });
    },
    [commitStateUpdate, addToast]
  );

  const updateTransaction = useCallback(
    (id, updates) => {
      commitStateUpdate((prev) => ({
        ...prev,
        transactions: prev.transactions
          .map((tx) =>
            tx.id === id
              ? {
                  ...tx,
                  description: updates.description.trim(),
                  amount: Number(updates.amount),
                  type: updates.type,
                  category: updates.category,
                  date: updates.date,
                  notes: updates.notes?.trim() || '',
                }
              : tx
          )
          .sort((a, b) => b.date.localeCompare(a.date)),
      }));

      addToast({
        title: 'Transaction updated',
        message: `Changes to "${updates.description.trim()}" saved.`,
        type: 'success',
      });
    },
    [commitStateUpdate, addToast]
  );

  const deleteTransaction = useCallback(
    (id) => {
      const target = state.transactions.find((t) => t.id === id);
      if (!target) return;

      commitStateUpdate((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((t) => t.id !== id),
      }));

      addToast({
        title: 'Transaction deleted',
        message: `"${target.description}" was removed.`,
        type: 'info',
        duration: 6000,
        action: {
          label: 'Undo',
          onClick: () => {
            commitStateUpdate((prev) => {
              if (prev.transactions.some((t) => t.id === target.id)) return prev;
              return {
                ...prev,
                transactions: [target, ...prev.transactions].sort((a, b) =>
                  b.date.localeCompare(a.date)
                ),
              };
            });
            addToast({
              title: 'Transaction restored',
              message: `"${target.description}" is back.`,
              type: 'success',
              duration: 2500,
            });
          },
        },
      });
    },
    [state.transactions, commitStateUpdate, addToast]
  );

  const toggleRecurringRule = useCallback(
    (ruleId) => {
      commitStateUpdate((prev) => {
        const nextRules = prev.recurringRules.map((rule) =>
          rule.id === ruleId ? { ...rule, active: !rule.active } : rule
        );
        const toggled = nextRules.find((r) => r.id === ruleId);
        const { newTransactions } = toggled?.active
          ? generateDueRecurringTransactions([toggled], prev.transactions, toDateString(new Date()))
          : { newTransactions: [] };

        return {
          ...prev,
          recurringRules: nextRules,
          transactions: newTransactions.length
            ? [...newTransactions, ...prev.transactions].sort((a, b) =>
                b.date.localeCompare(a.date)
              )
            : prev.transactions,
        };
      });
      addToast({
        title: 'Recurring schedule updated',
        type: 'info',
        duration: 2500,
      });
    },
    [commitStateUpdate, addToast]
  );

  const deleteRecurringRule = useCallback(
    (ruleId) => {
      const target = state.recurringRules.find((r) => r.id === ruleId);
      commitStateUpdate((prev) => ({
        ...prev,
        recurringRules: prev.recurringRules.filter((r) => r.id !== ruleId),
      }));
      if (target) {
        addToast({
          title: 'Recurring rule removed',
          message: `"${target.description}" will no longer auto-generate.`,
          type: 'info',
        });
      }
    },
    [state.recurringRules, commitStateUpdate, addToast]
  );

  const updateBudget = useCallback(
    (categoryId, limit) => {
      const numericLimit = Math.max(0, Number(limit) || 0);
      commitStateUpdate((prev) => ({
        ...prev,
        budgets: {
          ...prev.budgets,
          [categoryId]: numericLimit,
        },
      }));
      addToast({
        title: 'Budget updated',
        message: 'Monthly category limit saved.',
        type: 'success',
        duration: 2800,
      });
    },
    [commitStateUpdate, addToast]
  );

  const addGoal = useCallback(
    (goalInput) => {
      const newGoal = {
        id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: goalInput.name.trim(),
        targetAmount: Number(goalInput.targetAmount),
        currentAmount: Number(goalInput.currentAmount) || 0,
        deadline: goalInput.deadline || '',
        color: goalInput.color || '#6366f1',
        notes: goalInput.notes?.trim() || '',
      };
      commitStateUpdate((prev) => ({
        ...prev,
        goals: [newGoal, ...prev.goals],
      }));
      addToast({
        title: 'Savings goal created',
        message: `"${newGoal.name}" added to your goals.`,
        type: 'success',
      });
    },
    [commitStateUpdate, addToast]
  );

  const updateGoal = useCallback(
    (id, updates) => {
      commitStateUpdate((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === id
            ? {
                ...g,
                name: updates.name.trim(),
                targetAmount: Number(updates.targetAmount),
                currentAmount: Number(updates.currentAmount) || 0,
                deadline: updates.deadline || '',
                color: updates.color || g.color,
                notes: updates.notes?.trim() || '',
              }
            : g
        ),
      }));
      addToast({
        title: 'Goal updated',
        message: `"${updates.name.trim()}" saved.`,
        type: 'success',
      });
    },
    [commitStateUpdate, addToast]
  );

  const deleteGoal = useCallback(
    (id) => {
      const target = state.goals.find((g) => g.id === id);
      if (!target) return;
      commitStateUpdate((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== id),
      }));
      addToast({
        title: 'Goal deleted',
        message: `"${target.name}" removed.`,
        type: 'info',
        duration: 5000,
        action: {
          label: 'Undo',
          onClick: () => {
            commitStateUpdate((prev) => {
              if (prev.goals.some((g) => g.id === target.id)) return prev;
              return { ...prev, goals: [target, ...prev.goals] };
            });
          },
        },
      });
    },
    [state.goals, commitStateUpdate, addToast]
  );

  const contributeToGoal = useCallback(
    (id, amount) => {
      const added = Number(amount);
      if (!Number.isFinite(added) || added <= 0) return;
      const target = state.goals.find((g) => g.id === id);
      if (!target) return;

      const updatedAmount = target.currentAmount + added;
      const completedNow =
        target.currentAmount < target.targetAmount && updatedAmount >= target.targetAmount;

      commitStateUpdate((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === id ? { ...g, currentAmount: g.currentAmount + added } : g
        ),
      }));

      addToast({
        title: completedNow ? 'Goal reached!' : 'Contribution added',
        message: completedNow
          ? `Congratulations! You reached your "${target.name}" target.`
          : `Added funds to "${target.name}".`,
        type: 'success',
      });
    },
    [state.goals, commitStateUpdate, addToast]
  );

  const updateProfile = useCallback(
    async (partialProfile) => {
      const nextDisplayName =
        typeof partialProfile.displayName === 'string'
          ? partialProfile.displayName.trim()
          : state.profile?.displayName || '';

      commitStateUpdate((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...partialProfile,
          displayName: nextDisplayName,
        },
      }));

      if (typeof partialProfile.displayName === 'string' && nextDisplayName) {
        try {
          await syncAuthDisplayName(nextDisplayName);
        } catch {
          // Firestore profile still updated cleanly
        }
      }

      addToast({
        title: 'Profile saved',
        message: 'Your display name and avatar have been updated.',
        type: 'success',
        duration: 2800,
      });
    },
    [state.profile?.displayName, commitStateUpdate, syncAuthDisplayName, addToast]
  );

  const updateSettings = useCallback(
    (partial) => {
      commitStateUpdate((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
          themeVersion: 2,
        },
      }));
    },
    [commitStateUpdate]
  );

  const toggleTheme = useCallback(() => {
    commitStateUpdate((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
        themeVersion: 2,
      },
    }));
  }, [commitStateUpdate]);

  const toggleHideAmounts = useCallback(() => {
    commitStateUpdate((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        hideAmounts: !prev.settings.hideAmounts,
      },
    }));
  }, [commitStateUpdate]);

  const loadSampleData = useCallback(() => {
    setDismissedAlertIds([]);
    commitStateUpdate((prev) => {
      const sample = createSampleData();
      return {
        ...sample,
        profile: prev.profile,
        settings: {
          ...sample.settings,
          theme: prev.settings.theme,
          themeVersion: 2,
          currency: prev.settings.currency,
          hideAmounts: prev.settings.hideAmounts,
        },
      };
    });
    addToast({
      title: 'Sample data loaded',
      message: '6 months of realistic transactions, budgets, and goals restored.',
      type: 'success',
    });
  }, [commitStateUpdate, addToast]);

  const resetAllData = useCallback(() => {
    setDismissedAlertIds([]);
    commitStateUpdate((prev) => createEmptyData(prev.settings, prev.profile));
    addToast({
      title: 'All data cleared',
      message: 'Your workspace has been reset to a clean slate.',
      type: 'info',
    });
  }, [commitStateUpdate, addToast]);

  const importBackup = useCallback(
    (importedData) => {
      const { newTransactions } = generateDueRecurringTransactions(
        importedData.recurringRules,
        importedData.transactions,
        toDateString(new Date())
      );

      setDismissedAlertIds([]);
      commitStateUpdate((prev) => ({
        version: 1,
        initialized: true,
        transactions: [...newTransactions, ...importedData.transactions].sort((a, b) =>
          b.date.localeCompare(a.date)
        ),
        budgets: importedData.budgets,
        goals: importedData.goals,
        recurringRules: importedData.recurringRules,
        profile: importedData.profile?.displayName ? importedData.profile : prev.profile,
        settings: {
          ...importedData.settings,
          themeVersion: 2,
        },
      }));

      addToast({
        title: 'Backup imported',
        message: `Restored ${importedData.transactions.length} transactions and settings.`,
        type: 'success',
      });
    },
    [commitStateUpdate, addToast]
  );

  // Split posted entries (<= today) from future-dated scheduled entries (> today)
  const todayStr = toDateString(new Date());

  const postedTransactions = useMemo(
    () => state.transactions.filter((tx) => tx.date <= todayStr),
    [state.transactions, todayStr]
  );

  const futureTransactions = useMemo(
    () =>
      state.transactions
        .filter((tx) => tx.date > todayStr)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [state.transactions, todayStr]
  );

  const upcomingPayments = useMemo(() => {
    const recurringBills = getUpcomingRecurringBills(
      state.recurringRules,
      todayStr,
      20,
      state.transactions
    ).map((bill) => ({
      id: `rec-${bill.ruleId}-${bill.dueDate}`,
      ruleId: bill.ruleId,
      description: bill.description,
      amount: bill.amount,
      category: bill.category,
      frequency: bill.frequency,
      dueDate: bill.dueDate,
      daysUntilDue: bill.daysUntilDue,
      source: 'recurring',
    }));

    const manualScheduled = futureTransactions
      .filter((tx) => tx.type === 'expense')
      .map((tx) => ({
        id: `tx-${tx.id}`,
        txId: tx.id,
        description: tx.description,
        amount: Number(tx.amount) || 0,
        category: tx.category,
        frequency: tx.recurringId ? 'scheduled' : 'one-time',
        dueDate: tx.date,
        daysUntilDue: getDaysBetweenDates(todayStr, tx.date),
        source: 'scheduled',
      }));

    return [...recurringBills, ...manualScheduled].sort((a, b) =>
      a.dueDate.localeCompare(b.dueDate)
    );
  }, [state.recurringRules, state.transactions, futureTransactions, todayStr]);

  // Live Notification Alerts
  const alerts = useMemo(() => {
    const list = [];
    const currentMonthKey = getMonthKey(todayStr);

    const spentByCategory = {};
    for (const tx of postedTransactions) {
      if (tx.type === 'expense' && getMonthKey(tx.date) === currentMonthKey) {
        spentByCategory[tx.category] =
          (spentByCategory[tx.category] || 0) + (Number(tx.amount) || 0);
      }
    }

    for (const cat of EXPENSE_CATEGORIES) {
      const limit = Number(state.budgets[cat.id]) || 0;
      if (limit <= 0) continue;
      const spent = spentByCategory[cat.id] || 0;
      const pct = (spent / limit) * 100;

      if (pct > 100) {
        list.push({
          id: `budget-${cat.id}-${currentMonthKey}-danger`,
          kind: 'budget',
          severity: 'danger',
          title: `${cat.label} is over budget`,
          message: `${pct.toFixed(0)}% used`,
          amountValue: spent - limit,
          amountSuffix: 'over limit',
          route: '/budgets',
        });
      } else if (pct >= 80) {
        list.push({
          id: `budget-${cat.id}-${currentMonthKey}-warning`,
          kind: 'budget',
          severity: 'warning',
          title: `${cat.label} at ${pct.toFixed(0)}% of budget`,
          message: 'Approaching monthly limit',
          amountValue: limit - spent,
          amountSuffix: 'remaining',
          route: '/budgets',
        });
      }
    }

    for (const bill of upcomingPayments) {
      if (bill.daysUntilDue >= 0 && bill.daysUntilDue <= 3) {
        const dueLabel =
          bill.daysUntilDue === 0
            ? 'Due today'
            : bill.daysUntilDue === 1
            ? 'Due tomorrow'
            : `Due in ${bill.daysUntilDue} days`;

        list.push({
          id: `bill-${bill.id}`,
          kind: 'bill',
          severity: bill.daysUntilDue <= 1 ? 'warning' : 'info',
          title: `${bill.description}`,
          message: dueLabel,
          amountValue: bill.amount,
          amountSuffix: '',
          route: '/transactions',
        });
      }
    }

    return list.filter((item) => !dismissedAlertIds.includes(item.id));
  }, [postedTransactions, state.budgets, upcomingPayments, todayStr, dismissedAlertIds]);

  const dismissAlert = useCallback((id) => {
    setDismissedAlertIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const clearAllAlerts = useCallback(() => {
    setDismissedAlertIds((prev) => {
      const ids = alerts.map((a) => a.id);
      return Array.from(new Set([...prev, ...ids]));
    });
  }, [alerts]);

  const resolvedDisplayName =
    state.profile?.displayName?.trim() ||
    user?.displayName?.trim() ||
    user?.email?.split('@')[0] ||
    '';

  const value = useMemo(
    () => ({
      ...state,
      dataLoading,
      postedTransactions,
      futureTransactions,
      upcomingPayments,
      currency: state.settings.currency,
      theme: state.settings.theme,
      hideAmounts: Boolean(state.settings.hideAmounts),
      profile: {
        displayName: resolvedDisplayName,
        avatarColor: state.profile?.avatarColor || '#6366f1',
      },
      alerts,
      dismissAlert,
      clearAllAlerts,
      isTxModalOpen,
      editingTx,
      openTransactionModal,
      closeTransactionModal,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      toggleRecurringRule,
      deleteRecurringRule,
      updateBudget,
      addGoal,
      updateGoal,
      deleteGoal,
      contributeToGoal,
      updateProfile,
      updateSettings,
      toggleTheme,
      toggleHideAmounts,
      loadSampleData,
      resetAllData,
      importBackup,
    }),
    [
      state,
      dataLoading,
      postedTransactions,
      futureTransactions,
      upcomingPayments,
      resolvedDisplayName,
      alerts,
      dismissAlert,
      clearAllAlerts,
      isTxModalOpen,
      editingTx,
      openTransactionModal,
      closeTransactionModal,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      toggleRecurringRule,
      deleteRecurringRule,
      updateBudget,
      addGoal,
      updateGoal,
      deleteGoal,
      contributeToGoal,
      updateProfile,
      updateSettings,
      toggleTheme,
      toggleHideAmounts,
      loadSampleData,
      resetAllData,
      importBackup,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return ctx;
}

import { getClampedDayDate, getMonthKey, shiftMonth, toDateString } from '../utils/date';
import { generateDueRecurringTransactions } from '../utils/recurring';

export function createSampleData(baseDate = new Date()) {
  const todayStr = toDateString(baseDate);
  const currentMonthKey = getMonthKey(baseDate);

  const monthKeys = [];
  for (let i = 5; i >= 0; i -= 1) {
    monthKeys.push(shiftMonth(currentMonthKey, -i));
  }

  const dateInMonth = (monthKey, day) => {
    const [y, m] = monthKey.split('-').map(Number);
    const candidate = getClampedDayDate(y, m - 1, day);
    return candidate > todayStr ? todayStr : candidate;
  };

  const recurringStartMonth = monthKeys[3]; // 3 months ago
  const [recY, recM] = recurringStartMonth.split('-').map(Number);

  // Schedule internet/cloud bill 3 days ahead of today's day-of-month so an upcoming bill alert is naturally visible
  const upcomingAnchorDate = new Date(baseDate);
  upcomingAnchorDate.setDate(upcomingAnchorDate.getDate() + 3);
  const upcomingStartDate = getClampedDayDate(
    recY,
    recM - 1,
    upcomingAnchorDate.getDate()
  );

  const recurringRules = [
    {
      id: 'rec-salary',
      description: 'Monthly Tech Salary',
      amount: 95000,
      type: 'income',
      category: 'salary',
      frequency: 'monthly',
      startDate: getClampedDayDate(recY, recM - 1, 1),
      active: true,
      notes: 'Primary employer direct deposit',
    },
    {
      id: 'rec-rent',
      description: 'Apartment Rent',
      amount: 24000,
      type: 'expense',
      category: 'housing',
      frequency: 'monthly',
      startDate: getClampedDayDate(recY, recM - 1, 1),
      active: true,
      notes: '2BHK monthly lease',
    },
    {
      id: 'rec-internet',
      description: 'Fiber Broadband & Cloud',
      amount: 1499,
      type: 'expense',
      category: 'utilities',
      frequency: 'monthly',
      startDate: upcomingStartDate,
      active: true,
      notes: '300 Mbps fiber + storage',
    },
  ];

  const manualTransactions = [];
  let seq = 1;
  const pushTx = (tx) => {
    manualTransactions.push({
      id: `tx-sample-${seq++}`,
      ...tx,
    });
  };

  // Earlier 3 months before recurring rules started
  const earlierIncome = [88000, 92000, 90000];
  const earlierRent = [24000, 24000, 24000];

  monthKeys.forEach((mKey, idx) => {
    if (idx < 3) {
      pushTx({
        description: 'Monthly Tech Salary',
        amount: earlierIncome[idx],
        type: 'income',
        category: 'salary',
        date: dateInMonth(mKey, 1),
        notes: 'Monthly payroll',
      });
      pushTx({
        description: 'Apartment Rent',
        amount: earlierRent[idx],
        type: 'expense',
        category: 'housing',
        date: dateInMonth(mKey, 2),
        notes: 'Monthly lease',
      });
      pushTx({
        description: 'Fiber Broadband & Cloud',
        amount: 1499,
        type: 'expense',
        category: 'utilities',
        date: dateInMonth(mKey, 5),
        notes: 'Internet & cloud backup',
      });
    }

    // Freelance & Investments across months
    if (idx % 2 === 0) {
      pushTx({
        description: 'UI/UX Consulting Sprint',
        amount: 18500 + idx * 1500,
        type: 'income',
        category: 'freelance',
        date: dateInMonth(mKey, 14),
        notes: 'Design system advisory',
      });
    } else {
      pushTx({
        description: 'Mutual Fund Dividend',
        amount: 6400 + idx * 500,
        type: 'income',
        category: 'investments',
        date: dateInMonth(mKey, 11),
        notes: 'Quarterly index payout',
      });
    }

    // Monthly expenses scaled cleanly
    const isCurrentMonth = idx === 5;

    pushTx({
      description: 'Fresh Basket Supermarket',
      amount: isCurrentMonth ? 6850 : 6200 + idx * 350,
      type: 'expense',
      category: 'groceries',
      date: dateInMonth(mKey, isCurrentMonth ? 1 : 7),
      notes: 'Weekly produce and pantry essentials',
    });

    if (!isCurrentMonth || baseDate.getDate() >= 1) {
      pushTx({
        description: 'Electricity & Water Bill',
        amount: isCurrentMonth ? 3150 : 2850 + idx * 120,
        type: 'expense',
        category: 'utilities',
        date: dateInMonth(mKey, isCurrentMonth ? 1 : 9),
        notes: 'Monthly utility statement',
      });
    }

    pushTx({
      description: 'Metro Pass & Cab Rides',
      amount: isCurrentMonth ? 3600 : 3200 + idx * 180,
      type: 'expense',
      category: 'transport',
      date: dateInMonth(mKey, isCurrentMonth ? 1 : 12),
      notes: 'Daily commute and airport trips',
    });

    pushTx({
      description: 'Specialty Coffee & Bistro',
      amount: isCurrentMonth ? 4850 : 3900 + idx * 250,
      type: 'expense',
      category: 'food',
      date: dateInMonth(mKey, isCurrentMonth ? 1 : 16),
      notes: 'Team lunches & weekend dining',
    });

    pushTx({
      description: 'Gym & Wellness Club',
      amount: 2200,
      type: 'expense',
      category: 'health',
      date: dateInMonth(mKey, isCurrentMonth ? 1 : 18),
      notes: 'Monthly fitness membership',
    });

    pushTx({
      description: 'Streaming & Concert Tickets',
      amount: isCurrentMonth ? 2650 : 1800 + idx * 220,
      type: 'expense',
      category: 'entertainment',
      date: dateInMonth(mKey, isCurrentMonth ? 1 : 21),
      notes: 'Movies, music, and live events',
    });

    if (idx >= 3) {
      pushTx({
        description: isCurrentMonth ? 'Noise-Cancelling Headphones' : 'Workwear & Sneakers',
        amount: isCurrentMonth ? 9400 : 4800,
        type: 'expense',
        category: 'shopping',
        date: dateInMonth(mKey, isCurrentMonth ? 1 : 23),
        notes: isCurrentMonth ? 'Productivity upgrade' : 'Seasonal wardrobe refresh',
      });
    }

    if (idx === 4 || idx === 5) {
      pushTx({
        description: 'Frontend Architecture Course',
        amount: 2999,
        type: 'expense',
        category: 'education',
        date: dateInMonth(mKey, isCurrentMonth ? 1 : 25),
        notes: 'Annual learning subscription',
      });
    }
  });

  // Add recurring instances deterministically
  const { newTransactions: recurringInstances } = generateDueRecurringTransactions(
    recurringRules,
    manualTransactions,
    todayStr
  );

  // Guarantee zero future-dated transactions in sample dataset
  const transactions = [...manualTransactions, ...recurringInstances]
    .filter((tx) => tx.date <= todayStr)
    .sort((a, b) => b.date.localeCompare(a.date));

  // Budgets tailored so normal (<80%), warning (80-100%), and over-budget (>100%) are all visible!
  const budgets = {
    housing: 25000,       // 24,000 -> 96% (Amber warning)
    food: 5000,           // 4,850 -> 97% (Amber warning)
    groceries: 9000,      // 6,850 -> 76% (Healthy)
    transport: 4500,      // 3,600 -> 80% (Amber warning)
    utilities: 3600,      // 3,150 -> 87.5% (Amber warning)
    shopping: 8000,       // 9,400 -> 117.5% (Red over budget)
    health: 3500,         // 2,200 -> 63% (Healthy)
    entertainment: 4000,  // 2,650 -> 66% (Healthy)
    education: 5000,      // 2,999 -> 60% (Healthy)
    other: 3000,          // 0 -> 0%
  };

  const goals = [
    {
      id: 'goal-emergency',
      name: 'Emergency Reserve',
      targetAmount: 300000,
      currentAmount: 245000,
      deadline: shiftMonth(currentMonthKey, 4) + '-28',
      color: '#6366f1',
      notes: '6 months of essential living expenses',
    },
    {
      id: 'goal-japan',
      name: 'Tokyo & Kyoto Trip',
      targetAmount: 180000,
      currentAmount: 96000,
      deadline: shiftMonth(currentMonthKey, 9) + '-15',
      color: '#8b5cf6',
      notes: 'Flights, JR pass, and boutique stays',
    },
    {
      id: 'goal-workstation',
      name: 'Studio Workstation',
      targetAmount: 140000,
      currentAmount: 140000,
      deadline: todayStr,
      color: '#10b981',
      notes: 'Completed! Ready to purchase',
    },
    {
      id: 'goal-home',
      name: 'Home Down Payment',
      targetAmount: 1200000,
      currentAmount: 340000,
      deadline: shiftMonth(currentMonthKey, 24) + '-01',
      color: '#f59e0b',
      notes: 'Long-term property equity fund',
    },
  ];

  return {
    version: 1,
    initialized: true,
    transactions,
    budgets,
    goals,
    recurringRules,
    profile: {
      displayName: '',
      avatarColor: '#6366f1',
    },
    settings: {
      theme: 'dark',
      themeVersion: 2,
      currency: 'INR',
      hideAmounts: false,
    },
  };
}

export function createEmptyData(
  existingSettings = { theme: 'dark', themeVersion: 2, currency: 'INR', hideAmounts: false },
  existingProfile = { displayName: '', avatarColor: '#6366f1' }
) {
  return {
    version: 1,
    initialized: true,
    transactions: [],
    budgets: {
      housing: 0,
      food: 0,
      groceries: 0,
      transport: 0,
      utilities: 0,
      shopping: 0,
      health: 0,
      entertainment: 0,
      education: 0,
      other: 0,
    },
    goals: [],
    recurringRules: [],
    profile: existingProfile,
    settings: existingSettings,
  };
}

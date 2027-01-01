export const EXPENSE_CATEGORIES = [
  { id: 'housing', label: 'Housing & Rent', color: '#6366f1', icon: 'Home' },
  { id: 'food', label: 'Food & Dining', color: '#f59e0b', icon: 'Utensils' },
  { id: 'groceries', label: 'Groceries', color: '#10b981', icon: 'ShoppingCart' },
  { id: 'transport', label: 'Transport', color: '#3b82f6', icon: 'Car' },
  { id: 'utilities', label: 'Utilities & Bills', color: '#8b5cf6', icon: 'Zap' },
  { id: 'shopping', label: 'Shopping', color: '#ec4899', icon: 'ShoppingBag' },
  { id: 'health', label: 'Health & Fitness', color: '#14b8a6', icon: 'HeartPulse' },
  { id: 'entertainment', label: 'Entertainment', color: '#f43f5e', icon: 'Film' },
  { id: 'education', label: 'Education', color: '#0ea5e9', icon: 'GraduationCap' },
  { id: 'other', label: 'Other Expenses', color: '#64748b', icon: 'MoreHorizontal' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'Salary', color: '#10b981', icon: 'Briefcase' },
  { id: 'freelance', label: 'Freelance', color: '#6366f1', icon: 'Laptop' },
  { id: 'investments', label: 'Investments', color: '#8b5cf6', icon: 'TrendingUp' },
  { id: 'gifts', label: 'Bonus & Gifts', color: '#f59e0b', icon: 'Gift' },
  { id: 'refunds', label: 'Refunds', color: '#06b6d4', icon: 'RotateCcw' },
  { id: 'other_income', label: 'Other Income', color: '#64748b', icon: 'Wallet' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategoriesByType(type) {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

export function getCategoryMeta(categoryId) {
  return (
    ALL_CATEGORIES.find((cat) => cat.id === categoryId) || {
      id: categoryId || 'other',
      label: categoryId || 'Other',
      color: '#64748b',
      icon: 'Tag',
    }
  );
}

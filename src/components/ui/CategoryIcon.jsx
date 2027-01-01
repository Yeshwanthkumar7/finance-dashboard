import {
  Briefcase,
  Car,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  MoreHorizontal,
  RotateCcw,
  ShoppingBag,
  ShoppingCart,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';
import { getCategoryMeta } from '../../constants/categories';

const ICONS = {
  Home,
  Utensils,
  ShoppingCart,
  Car,
  Zap,
  ShoppingBag,
  HeartPulse,
  Film,
  GraduationCap,
  MoreHorizontal,
  Briefcase,
  Laptop,
  TrendingUp,
  Gift,
  RotateCcw,
  Wallet,
  Tag,
};

export function CategoryIcon({ categoryId, size = 'md' }) {
  const meta = getCategoryMeta(categoryId);
  const Icon = ICONS[meta.icon] || Tag;
  const boxSize = size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-10 h-10 rounded-xl';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <div
      className={`${boxSize} flex items-center justify-center shrink-0`}
      style={{
        backgroundColor: `${meta.color}18`,
        color: meta.color,
      }}
      aria-hidden="true"
    >
      <Icon className={iconSize} />
    </div>
  );
}

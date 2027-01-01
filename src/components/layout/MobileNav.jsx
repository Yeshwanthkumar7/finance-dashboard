import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NavLink, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogOut, Menu, Moon, Plus, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { useToast } from '../../context/ToastContext';
import { useReducedMotionPreference } from '../../hooks/useReducedMotion';
import { Button } from '../ui/Button';
import { NotificationBell } from '../ui/NotificationBell';
import { UserAvatar } from '../ui/UserAvatar';
import { BrandMark, NAV_ITEMS, SidebarContent } from './Sidebar';

export function MobileTopBar({ onOpenDrawer }) {
  const { user } = useAuth();
  const {
    openTransactionModal,
    theme,
    toggleTheme,
    hideAmounts,
    toggleHideAmounts,
    profile,
  } = useFinance();

  const shortName =
    profile?.displayName?.trim() ||
    user?.displayName?.trim() ||
    user?.email?.split('@')[0] ||
    'Account';

  return (
    <header className="md:hidden sticky top-0 z-30 glass-panel border-b border-slate-200/70 dark:border-slate-800/80 px-3 py-2">
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open navigation sidebar"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:text-slate-950 hover:bg-indigo-500/14 dark:text-slate-300 dark:hover:text-white dark:hover:bg-indigo-400/16 transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>

          <NavLink to="/" className="flex items-center gap-1.5 shrink-0">
            <BrandMark size={28} />
          </NavLink>

          <NavLink
            to="/settings"
            aria-label={`Profile: ${shortName}`}
            className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-indigo-500/12 dark:bg-indigo-950/60 border border-indigo-400/25 min-w-0 max-w-[104px] sm:max-w-[140px]"
          >
            <UserAvatar name={shortName} color={profile?.avatarColor} size="sm" />
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">
              {shortName}
            </span>
          </NavLink>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={toggleHideAmounts}
            aria-label={hideAmounts ? 'Show money amounts' : 'Hide money amounts'}
            aria-pressed={hideAmounts}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              hideAmounts
                ? 'bg-indigo-500/22 text-indigo-700 dark:bg-indigo-500/25 dark:text-cyan-300 border border-indigo-400/35'
                : 'text-slate-700 hover:bg-indigo-500/14 dark:text-slate-300 dark:hover:bg-indigo-400/16'
            }`}
          >
            {hideAmounts ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>

          <NotificationBell />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:bg-indigo-500/14 dark:text-slate-300 dark:hover:bg-indigo-400/16 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => openTransactionModal()}
            aria-label="Add new transaction"
            className="inline-flex items-center justify-center gap-1 px-2.5 h-8 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-semibold shadow-sm active:scale-[0.97] transition-transform cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function DesktopClosedBar({ onReopen }) {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const {
    openTransactionModal,
    theme,
    toggleTheme,
    hideAmounts,
    toggleHideAmounts,
    profile,
  } = useFinance();
  const displayName =
    profile?.displayName?.trim() ||
    user?.displayName?.trim() ||
    user?.email?.split('@')[0] ||
    'Account';

  const handleLogout = async () => {
    try {
      await logout();
      addToast({ title: 'Logged out', message: 'You have been signed out safely.', type: 'info' });
    } catch {
      addToast({ title: 'Logout failed', type: 'error' });
    }
  };

  return (
    <header className="hidden md:flex sticky top-0 z-20 glass-panel border-b border-slate-200/70 dark:border-slate-800/80 px-6 py-2.5 items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <Button
          variant="outline"
          size="sm"
          onClick={onReopen}
          aria-label="Open navigation sidebar"
          title="Reopen sidebar"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
        </Button>

        <NavLink to="/" className="flex items-center gap-2 shrink-0">
          <BrandMark size={28} />
          <span className="font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
            Monetra
          </span>
        </NavLink>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <NavLink
          to="/settings"
          title={`Profile: ${displayName}`}
          className="inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-indigo-500/12 hover:bg-indigo-500/20 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 border border-indigo-400/25 transition-colors max-w-[160px]"
        >
          <UserAvatar name={profile?.displayName} color={profile?.avatarColor} size="sm" />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
            {displayName}
          </span>
        </NavLink>

        <button
          type="button"
          onClick={toggleHideAmounts}
          aria-label={hideAmounts ? 'Show money amounts' : 'Hide money amounts'}
          aria-pressed={hideAmounts}
          title={hideAmounts ? 'Show amounts' : 'Hide amounts'}
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
            hideAmounts
              ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-300'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          {hideAmounts ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>

        <NotificationBell />

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <Button onClick={() => openTransactionModal()} size="sm">
          <Plus className="w-3.5 h-3.5" />
          <span>New Entry</span>
        </Button>

        <button
          type="button"
          onClick={handleLogout}
          aria-label="Log out"
          title="Log out"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500 hover:text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}

export function MobileSidebarDrawer({ isOpen, onClose }) {
  const prefersReduced = useReducedMotionPreference();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation sidebar"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.aside
            initial={prefersReduced ? { x: 0 } : { x: '-100%' }}
            animate={{ x: 0 }}
            exit={prefersReduced ? { x: '-100%' } : { x: '-100%' }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { duration: 0.22, ease: [0.16, 1, 0.3, 1] }
            }
            className="relative z-10 w-72 max-w-[84vw] h-full nav-frosted border-r px-4 py-5 shadow-2xl"
          >
            <SidebarContent isDrawer onClose={onClose} />
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function MobileBottomNav() {
  const location = useLocation();

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 glass-panel border-t border-slate-200/80 dark:border-slate-800/80 px-1.5 py-1.5"
    >
      <ul className="grid grid-cols-6 gap-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.end
            ? location.pathname === item.to
            : location.pathname.startsWith(item.to);

          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                aria-label={item.label}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-[10px] font-medium transition-colors ${
                  isActive
                    ? 'text-indigo-700 dark:text-indigo-300 font-semibold'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/20 to-violet-500/20 dark:from-indigo-500/25 dark:to-violet-500/25 border border-indigo-400/35 dark:border-indigo-400/40"
                    aria-hidden="true"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4 shrink-0" />
                <span className="relative z-10 truncate max-w-full">{item.mobileLabel}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

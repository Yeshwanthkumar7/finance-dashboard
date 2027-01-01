import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NavLink, useLocation } from 'react-router-dom';
import {
  ArrowLeftRight,
  BarChart3,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  EyeOff,
  LayoutDashboard,
  LogOut,
  Moon,
  PiggyBank,
  Plus,
  Settings,
  Sun,
  Target,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { useToast } from '../../context/ToastContext';
import { useReducedMotionPreference } from '../../hooks/useReducedMotion';
import { Button } from '../ui/Button';
import { NotificationBell } from '../ui/NotificationBell';
import { SidebarTooltip } from '../ui/SidebarTooltip';
import { UserAvatar } from '../ui/UserAvatar';

export const NAV_ITEMS = [
  { to: '/', label: 'Overview', mobileLabel: 'Home', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transactions', mobileLabel: 'Ledger', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budgets', mobileLabel: 'Budgets', icon: PiggyBank },
  { to: '/goals', label: 'Savings Goals', mobileLabel: 'Goals', icon: Target },
  { to: '/reports', label: 'Reports', mobileLabel: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', mobileLabel: 'Settings', icon: Settings },
];

export const DEFAULT_SIDEBAR_WIDTH = 256;
export const MIN_SIDEBAR_WIDTH = 220;
export const MAX_SIDEBAR_WIDTH = 360;
export const COLLAPSED_SIDEBAR_WIDTH = 76;

export function BrandMark({ size = 34 }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-[0_6px_16px_-6px_rgba(79,70,229,0.65),inset_0_1px_0_rgba(255,255,255,0.28)] shrink-0"
      aria-hidden="true"
    >
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none">
        <path
          d="M4 17V7.5C4 6.67 4.67 6 5.5 6C6.02 6 6.5 6.27 6.77 6.71L11.15 13.78C11.54 14.41 12.46 14.41 12.85 13.78L17.23 6.71C17.5 6.27 17.98 6 18.5 6C19.33 6 20 6.67 20 7.5V17"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function SidebarContent({
  isDrawer = false,
  isCollapsed = false,
  onToggleCollapse,
  onClose,
}) {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const {
    openTransactionModal,
    theme,
    toggleTheme,
    hideAmounts,
    toggleHideAmounts,
    currency,
    profile,
  } = useFinance();
  const location = useLocation();
  const displayName =
    profile?.displayName?.trim() ||
    user?.displayName?.trim() ||
    user?.email?.split('@')[0] ||
    'Account';

  const handleLogout = async () => {
    try {
      await logout();
      if (isDrawer) onClose?.();
      addToast({
        title: 'Logged out',
        message: 'You have been signed out safely.',
        type: 'info',
      });
    } catch {
      addToast({
        title: 'Logout failed',
        message: 'Please try signing out again.',
        type: 'error',
      });
    }
  };
  const showCollapsed = isCollapsed && !isDrawer;

  return (
    <div className="flex flex-col h-full justify-between overflow-y-auto overflow-x-visible">
      <div className="space-y-4">
        {/* Top Header */}
        <div
          className={`flex items-center ${
            showCollapsed ? 'flex-col gap-2' : 'justify-between gap-1.5 px-1'
          }`}
        >
          <NavLink
            to="/"
            onClick={isDrawer ? onClose : undefined}
            className="flex items-center gap-2.5 min-w-0"
            title="Monetra Overview"
          >
            <BrandMark size={34} />
            {!showCollapsed && (
              <div className="min-w-0">
                <span className="font-display text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white block leading-tight truncate">
                  Monetra
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block truncate">
                  Personal Ledger
                </span>
              </div>
            )}
          </NavLink>

          <div className={`flex items-center gap-1 shrink-0 ${showCollapsed ? 'flex-col' : ''}`}>
            {!isDrawer && onToggleCollapse && (
              <SidebarTooltip
                label={showCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                show={showCollapsed}
              >
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  aria-label={showCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  aria-expanded={!showCollapsed}
                  title={showCollapsed ? 'Expand sidebar' : 'Collapse to icons'}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-indigo-500/14 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-indigo-400/16 transition-colors cursor-pointer"
                >
                  {showCollapsed ? (
                    <ChevronsRight className="w-4 h-4" />
                  ) : (
                    <ChevronsLeft className="w-4 h-4" />
                  )}
                </button>
              </SidebarTooltip>
            )}

            <SidebarTooltip label="Close sidebar" show={showCollapsed}>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sidebar"
                title="Close sidebar"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </SidebarTooltip>
          </div>
        </div>

        {/* Utility Bar (Privacy Eye, Notifications Bell, Theme) */}
        <div
          className={`flex items-center ${
            showCollapsed
              ? 'flex-col gap-1.5 py-1.5 border-y border-indigo-400/20'
              : 'justify-between px-2 py-1.5 rounded-xl bg-indigo-500/10 dark:bg-indigo-950/55 border border-indigo-400/25'
          }`}
        >
          {!showCollapsed && (
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 pl-1">
              Controls
            </span>
          )}
          <div className={`flex items-center gap-0.5 ${showCollapsed ? 'flex-col gap-1' : ''}`}>
            <SidebarTooltip
              label={hideAmounts ? 'Show amounts' : 'Hide amounts'}
              show={showCollapsed}
            >
              <button
                type="button"
                onClick={toggleHideAmounts}
                aria-label={hideAmounts ? 'Show money amounts' : 'Hide money amounts'}
                aria-pressed={hideAmounts}
                title={hideAmounts ? 'Show amounts' : 'Hide amounts'}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  hideAmounts
                    ? 'bg-indigo-500/22 text-indigo-700 dark:bg-indigo-500/25 dark:text-cyan-300 border border-indigo-400/35'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-indigo-500/14 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-indigo-400/16'
                }`}
              >
                {hideAmounts ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </SidebarTooltip>

            <NotificationBell />

            <SidebarTooltip
              label={theme === 'dark' ? 'Light theme' : 'Dark theme'}
              show={showCollapsed}
            >
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-indigo-500/14 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-indigo-400/16 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </SidebarTooltip>
          </div>
        </div>

        {/* New Transaction CTA */}
        <SidebarTooltip label="New Entry (N)" show={showCollapsed}>
          <Button
            onClick={() => {
              if (isDrawer) onClose?.();
              openTransactionModal();
            }}
            aria-label="New Entry"
            className={
              showCollapsed ? 'w-10 h-10 p-0 mx-auto rounded-xl' : 'w-full justify-between px-3.5'
            }
            size="lg"
          >
            <span className="inline-flex items-center gap-2">
              <Plus className="w-4 h-4 shrink-0" />
              {!showCollapsed && <span>New Entry</span>}
            </span>
            {!showCollapsed && (
              <kbd className="font-mono-tech px-1.5 py-0.5 text-[10px] font-semibold rounded bg-white/18 text-white border border-white/25">
                N
              </kbd>
            )}
          </Button>
        </SidebarTooltip>

        {/* Navigation Links */}
        <nav aria-label="Sidebar links" className="space-y-1">
          {!showCollapsed && (
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Workspace
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);

            return (
              <SidebarTooltip key={item.to} label={item.label} show={showCollapsed}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={isDrawer ? onClose : undefined}
                  aria-label={item.label}
                  className={`relative flex items-center ${
                    showCollapsed ? 'justify-center w-10 h-10 mx-auto p-0' : 'gap-3 px-3 py-2.5'
                  } rounded-xl text-[13.5px] font-medium transition-colors duration-150 ${
                    isActive
                      ? 'text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {isActive && !isDrawer && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/20 to-violet-500/20 dark:from-indigo-500/25 dark:to-violet-500/25 border border-indigo-400/35 dark:border-indigo-400/40 shadow-[0_0_20px_-6px_rgba(99,102,241,0.45)]"
                      aria-hidden="true"
                    />
                  )}
                  {isActive && isDrawer && (
                    <span
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/20 to-violet-500/20 dark:from-indigo-500/25 dark:to-violet-500/25 border border-indigo-400/35 dark:border-indigo-400/40"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="relative z-10 w-4 h-4 shrink-0" />
                  {!showCollapsed && <span className="relative z-10 truncate">{item.label}</span>}
                </NavLink>
              </SidebarTooltip>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Logout Footer */}
      <div className="space-y-2 pt-3">
        <SidebarTooltip label={`${displayName} (${currency})`} show={showCollapsed}>
          <NavLink
            to="/settings"
            onClick={isDrawer ? onClose : undefined}
            title={`Profile: ${displayName}`}
            className={`flex items-center ${
              showCollapsed
                ? 'justify-center p-1.5 mx-auto rounded-xl'
                : 'gap-2.5 p-2.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/18 dark:bg-indigo-950/55 dark:hover:bg-indigo-900/55 border border-indigo-400/25'
            } transition-colors`}
          >
            <UserAvatar name={displayName} color={profile?.avatarColor} size="md" />
            {!showCollapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Account settings
                  </p>
                </div>
                <span className="font-mono-tech px-1.5 py-0.5 rounded-md bg-indigo-500/15 dark:bg-indigo-500/25 text-indigo-700 dark:text-cyan-300 text-[10px] font-semibold border border-indigo-400/30 shrink-0">
                  {currency}
                </span>
              </>
            )}
          </NavLink>
        </SidebarTooltip>

        <SidebarTooltip label="Log out" show={showCollapsed}>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className={`flex items-center ${
              showCollapsed
                ? 'justify-center w-10 h-9 mx-auto rounded-xl'
                : 'w-full justify-center gap-2 px-3 py-2 rounded-xl'
            } text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/15 border border-rose-400/25 transition-colors cursor-pointer`}
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {!showCollapsed && <span>Log out</span>}
          </button>
        </SidebarTooltip>

        {!showCollapsed && (
          <div className="flex items-center justify-between px-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>Quick add</span>
            <span className="inline-flex items-center gap-1">
              Press <kbd className="kbd-cap">N</kbd>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar({
  width,
  isCollapsed,
  isClosed,
  onResize,
  onResetWidth,
  onToggleCollapse,
  onClose,
}) {
  const prefersReduced = useReducedMotionPreference();
  const [isDragging, setIsDragging] = useState(false);

  const clampWidth = useCallback(
    (val) => Math.min(MAX_SIDEBAR_WIDTH, Math.max(MIN_SIDEBAR_WIDTH, Math.round(val))),
    []
  );

  useEffect(() => {
    if (!isDragging) return undefined;

    const prevSelect = document.body.style.userSelect;
    const prevCursor = document.body.style.cursor;
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';

    const handlePointerMove = (event) => {
      onResize(clampWidth(event.clientX));
    };

    const handlePointerUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      document.body.style.userSelect = prevSelect;
      document.body.style.cursor = prevCursor;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging, clampWidth, onResize]);

  const handleSeparatorKeyDown = (event) => {
    if (isCollapsed) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      onResize(clampWidth(width + 16));
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onResize(clampWidth(width - 16));
    } else if (event.key === 'Home' || event.key === 'Enter') {
      event.preventDefault();
      onResetWidth();
    }
  };

  const targetWidth = isCollapsed ? COLLAPSED_SIDEBAR_WIDTH : width;

  return (
    <AnimatePresence initial={false}>
      {!isClosed && (
        <motion.aside
          key="desktop-sidebar"
          aria-label="Primary navigation"
          initial={prefersReduced ? { width: targetWidth, opacity: 1 } : { width: 0, opacity: 0 }}
          animate={{ width: targetWidth, opacity: 1 }}
          exit={prefersReduced ? { width: 0, opacity: 0 } : { width: 0, opacity: 0 }}
          transition={
            isDragging || prefersReduced
              ? { duration: 0 }
              : { duration: 0.22, ease: [0.16, 1, 0.3, 1] }
          }
          style={{ width: targetWidth }}
          className={`hidden md:flex md:flex-col md:shrink-0 md:sticky md:top-0 md:h-dvh z-30 relative border-r nav-frosted py-5 ${
            isCollapsed ? 'px-2.5 overflow-visible' : 'px-3.5 overflow-hidden'
          }`}
        >
          <SidebarContent
            isCollapsed={isCollapsed}
            onToggleCollapse={onToggleCollapse}
            onClose={onClose}
          />

          {/* Resizable Drag Handle (enabled when expanded) */}
          {!isCollapsed && (
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Resize sidebar width (double-click to reset)"
              aria-valuenow={width}
              aria-valuemin={MIN_SIDEBAR_WIDTH}
              aria-valuemax={MAX_SIDEBAR_WIDTH}
              title="Drag to resize • Double-click to reset"
              onPointerDown={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDoubleClick={onResetWidth}
              onKeyDown={handleSeparatorKeyDown}
              className="group absolute top-0 right-0 bottom-0 w-2.5 translate-x-1/2 cursor-col-resize z-20 flex items-center justify-center focus-visible:outline-none"
            >
              <span
                className={`w-[2px] h-full transition-colors ${
                  isDragging
                    ? 'bg-indigo-500'
                    : 'bg-transparent group-hover:bg-indigo-500/55 group-focus-visible:bg-indigo-500'
                }`}
              />
              <span
                className={`absolute w-1 h-9 rounded-full transition-opacity ${
                  isDragging
                    ? 'opacity-100 bg-indigo-500'
                    : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 bg-indigo-500/80'
                }`}
              />
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Bell, CalendarClock, CheckCheck, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFinance } from '../../context/FinanceContext';
import { Amount } from './Amount';

export function NotificationBell() {
  const { alerts, dismissAlert, clearAllAlerts } = useFinance();
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 64, left: 16, right: null });
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const navigate = useNavigate();

  const updatePosition = useCallback(() => {
    if (!buttonRef.current || typeof window === 'undefined') return;
    const rect = buttonRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const panelWidth = Math.min(384, vw - 24);

    if (vw < 640) {
      setCoords({ top: Math.min(rect.bottom + 8, vh - 200), left: 12, right: 12 });
      return;
    }

    // Prefer opening to the right of sidebar buttons if in left rail, else align right edge
    if (rect.left < vw / 2) {
      const targetLeft = Math.min(rect.right + 12, vw - panelWidth - 16);
      const targetTop = Math.max(16, Math.min(rect.top, vh - 360));
      setCoords({ top: targetTop, left: Math.max(12, targetLeft), right: null });
    } else {
      const targetLeft = Math.max(16, rect.right - panelWidth);
      setCoords({ top: rect.bottom + 10, left: targetLeft, right: null });
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    updatePosition();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    const handleClickOutside = (event) => {
      const clickedButton = buttonRef.current && buttonRef.current.contains(event.target);
      const clickedPanel = panelRef.current && panelRef.current.contains(event.target);
      if (!clickedButton && !clickedPanel) {
        setIsOpen(false);
      }
    };

    const handleResizeOrScroll = () => updatePosition();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResizeOrScroll);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResizeOrScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, updatePosition]);

  const count = alerts.length;

  const panelContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.97 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          role="region"
          aria-label="Notifications panel"
          style={
            coords.right !== null
              ? { top: coords.top, left: coords.left, right: coords.right }
              : { top: coords.top, left: coords.left, width: 'min(384px, calc(100vw - 24px))' }
          }
          className="fixed z-50 popover-surface rounded-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                Alerts
              </span>
              {count > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 tabular-nums">
                  {count}
                </span>
              )}
            </div>

            {count > 0 && (
              <button
                type="button"
                onClick={clearAllAlerts}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Dismiss all</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {count === 0 ? (
              <div className="p-6 text-center space-y-1.5">
                <div className="w-10 h-10 mx-auto rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckCheck className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  All caught up
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No budgets above 80% and no bills due in the next 3 days.
                </p>
              </div>
            ) : (
              alerts.map((alert) => {
                const isBudget = alert.kind === 'budget';
                const badgeStyle =
                  alert.severity === 'danger'
                    ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400'
                    : alert.severity === 'warning'
                    ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400'
                    : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400';

                return (
                  <div
                    key={alert.id}
                    className="p-3.5 hover:bg-indigo-500/10 dark:hover:bg-indigo-400/10 transition-colors flex items-start gap-3"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${badgeStyle}`}
                    >
                      {isBudget ? (
                        <AlertTriangle className="w-4 h-4" />
                      ) : (
                        <CalendarClock className="w-4 h-4" />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        navigate(alert.route);
                      }}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {alert.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-1">
                        <span>{alert.message}</span>
                        {alert.amountValue > 0 && (
                          <>
                            <span>•</span>
                            <Amount
                              value={alert.amountValue}
                              className="font-semibold text-slate-700 dark:text-slate-300"
                            />
                            {alert.amountSuffix && <span>{alert.amountSuffix}</span>}
                          </>
                        )}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => dismissAlert(alert.id)}
                      aria-label={`Dismiss alert ${alert.title}`}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={count > 0 ? `Notifications (${count} alerts)` : 'Notifications'}
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="Notifications"
        className="relative w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-indigo-500/14 dark:text-slate-300 dark:hover:text-white dark:hover:bg-indigo-400/16 transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none flex items-center justify-center shadow-xs tabular-nums">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {typeof document !== 'undefined' ? createPortal(panelContent, document.body) : null}
    </div>
  );
}

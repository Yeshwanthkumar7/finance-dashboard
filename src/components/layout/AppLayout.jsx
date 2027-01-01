import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useFinance } from '../../context/FinanceContext';
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut';
import { TransactionModal } from '../transactions/TransactionModal';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { AnimatedBackdrop } from './AnimatedBackdrop';
import {
  DesktopClosedBar,
  MobileBottomNav,
  MobileSidebarDrawer,
  MobileTopBar,
} from './MobileNav';
import {
  DEFAULT_SIDEBAR_WIDTH,
  MAX_SIDEBAR_WIDTH,
  MIN_SIDEBAR_WIDTH,
  Sidebar,
} from './Sidebar';

const SIDEBAR_STORAGE_KEY = 'monetra_sidebar_v1';

function loadSidebarState() {
  try {
    const raw = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (!raw) {
      return { width: DEFAULT_SIDEBAR_WIDTH, isCollapsed: false, isClosed: false };
    }
    const parsed = JSON.parse(raw);
    const numWidth = Number(parsed?.width);
    const width = Number.isFinite(numWidth)
      ? Math.min(MAX_SIDEBAR_WIDTH, Math.max(MIN_SIDEBAR_WIDTH, Math.round(numWidth)))
      : DEFAULT_SIDEBAR_WIDTH;
    return {
      width,
      isCollapsed: Boolean(parsed?.isCollapsed),
      isClosed: Boolean(parsed?.isClosed),
    };
  } catch {
    return { width: DEFAULT_SIDEBAR_WIDTH, isCollapsed: false, isClosed: false };
  }
}

export function AppLayout({ children }) {
  const location = useLocation();
  const { isTxModalOpen, openTransactionModal } = useFinance();
  const [sidebarState, setSidebarState] = useState(loadSidebarState);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(sidebarState));
    } catch {
      // Ignore storage quota errors
    }
  }, [sidebarState]);

  useKeyboardShortcut('n', () => openTransactionModal(), {
    enabled: !isTxModalOpen,
  });

  const handleResize = useCallback((nextWidth) => {
    setSidebarState((prev) => ({ ...prev, width: nextWidth }));
  }, []);

  const handleResetWidth = useCallback(() => {
    setSidebarState((prev) => ({ ...prev, width: DEFAULT_SIDEBAR_WIDTH }));
  }, []);

  const handleToggleCollapse = useCallback(() => {
    setSidebarState((prev) => ({ ...prev, isCollapsed: !prev.isCollapsed }));
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setSidebarState((prev) => ({ ...prev, isClosed: true }));
  }, []);

  const handleReopenSidebar = useCallback(() => {
    setSidebarState((prev) => ({ ...prev, isClosed: false }));
  }, []);

  return (
    <div className="relative min-h-dvh flex flex-col md:flex-row">
      <AnimatedBackdrop />

      <Sidebar
        width={sidebarState.width}
        isCollapsed={sidebarState.isCollapsed}
        isClosed={sidebarState.isClosed}
        onResize={handleResize}
        onResetWidth={handleResetWidth}
        onToggleCollapse={handleToggleCollapse}
        onClose={handleCloseSidebar}
      />

      <MobileSidebarDrawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <MobileTopBar onOpenDrawer={() => setIsMobileDrawerOpen(true)} />
        {sidebarState.isClosed && <DesktopClosedBar onReopen={handleReopenSidebar} />}

        <main className="flex-1 px-3.5 sm:px-6 lg:px-9 pt-6 pb-24 md:pb-10 max-w-7xl w-full mx-auto min-w-0">
          <ErrorBoundary>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </ErrorBoundary>
        </main>
      </div>

      <MobileBottomNav />
      <TransactionModal />
    </div>
  );
}

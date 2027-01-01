import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { SplashScreen } from './components/auth/SplashScreen';
import { AppLayout } from './components/layout/AppLayout';
import { ToastContainer } from './components/ui/ToastContainer';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { ToastProvider } from './context/ToastContext';
import { BudgetsPage } from './pages/BudgetsPage';
import { DashboardPage } from './pages/DashboardPage';
import { GoalsPage } from './pages/GoalsPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RegisterPage } from './pages/RegisterPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { WelcomePage } from './pages/WelcomePage';

function ProtectedShell({ children }) {
  const { user } = useAuth();
  const { dataLoading } = useFinance();

  if (!user) {
    return <Navigate to="/welcome" replace />;
  }

  return (
    <AppLayout>
      {dataLoading ? (
        <div className="min-h-[60dvh] flex flex-col items-center justify-center gap-3 text-slate-300">
          <Loader2 className="w-7 h-7 animate-spin text-indigo-400" />
          <p className="text-xs font-medium">Loading your financial ledger...</p>
        </div>
      ) : (
        children
      )}
    </AppLayout>
  );
}

function PublicOnlyRoute({ children }) {
  const { user } = useAuth();
  if (user) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function AppRoutes() {
  const { user, isCheckingAuth } = useAuth();

  if (isCheckingAuth) {
    return <SplashScreen />;
  }

  return (
    <Routes>
      {/* Public Auth / Welcome Routes */}
      <Route
        path="/welcome"
        element={
          <PublicOnlyRoute>
            <WelcomePage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        }
      />

      {/* Protected App Routes */}
      <Route
        path="/"
        element={
          <ProtectedShell>
            <DashboardPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/transactions"
        element={
          <ProtectedShell>
            <TransactionsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/budgets"
        element={
          <ProtectedShell>
            <BudgetsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/goals"
        element={
          <ProtectedShell>
            <GoalsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedShell>
            <ReportsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedShell>
            <SettingsPage />
          </ProtectedShell>
        }
      />

      {/* 404 Catch-All */}
      <Route
        path="*"
        element={
          user ? (
            <ProtectedShell>
              <NotFoundPage />
            </ProtectedShell>
          ) : (
            <NotFoundPage isLoggedOut />
          )
        }
      />
    </Routes>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <FinanceProvider>
              <AppRoutes />
              <ToastContainer />
            </FinanceProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Database,
  Download,
  LogOut,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { useToast } from '../context/ToastContext';
import { CURRENCIES, formatCurrency } from '../utils/currency';
import { exportBackupToJson, validateBackupPayload } from '../utils/export';
import { Amount } from '../components/ui/Amount';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { GlassCard } from '../components/ui/GlassCard';
import { UserAvatar } from '../components/ui/UserAvatar';

const AVATAR_COLORS = [
  { hex: '#6366f1', label: 'Indigo' },
  { hex: '#7c3aed', label: 'Violet' },
  { hex: '#10b981', label: 'Emerald' },
  { hex: '#0ea5e9', label: 'Sky' },
  { hex: '#f59e0b', label: 'Amber' },
  { hex: '#ec4899', label: 'Pink' },
  { hex: '#f43f5e', label: 'Rose' },
  { hex: '#475569', label: 'Slate' },
];

export function SettingsPage() {
  const { user, logout } = useAuth();
  const {
    transactions,
    budgets,
    goals,
    recurringRules,
    profile,
    settings,
    theme,
    currency,
    updateProfile,
    updateSettings,
    loadSampleData,
    resetAllData,
    importBackup,
  } = useFinance();
  const { addToast } = useToast();

  const fileInputRef = useRef(null);
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [avatarColor, setAvatarColor] = useState(profile?.avatarColor || '#6366f1');
  const [nameError, setNameError] = useState('');
  const [importError, setImportError] = useState('');
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);

  useEffect(() => {
    setDisplayName(profile?.displayName || '');
    setAvatarColor(profile?.avatarColor || '#6366f1');
  }, [profile]);

  const handleProfileSubmit = (event) => {
    event.preventDefault();
    const trimmed = displayName.trim();
    if (trimmed.length > 50) {
      setNameError('Display name must be 50 characters or fewer.');
      return;
    }
    setNameError('');
    updateProfile({
      displayName: trimmed,
      avatarColor,
    });
  };

  const handleExportJson = () => {
    exportBackupToJson({ transactions, budgets, goals, recurringRules, profile, settings });
    addToast({
      title: 'Backup exported',
      message: 'Your complete financial snapshot was saved as JSON.',
      type: 'success',
    });
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setImportError('');
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = validateBackupPayload(parsed);

      if (!result.valid) {
        setImportError(result.error);
        addToast({
          title: 'Import failed',
          message: result.error,
          type: 'error',
        });
        return;
      }

      importBackup(result.data);
    } catch {
      const msg = 'Could not parse JSON file. Make sure you selected a valid Monetra backup.';
      setImportError(msg);
      addToast({
        title: 'Invalid JSON file',
        message: msg,
        type: 'error',
      });
    }
  };

  const handleLoadSample = () => {
    if (transactions.length > 0 || goals.length > 0) {
      setIsSampleModalOpen(true);
    } else {
      loadSampleData();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Personalize your profile, appearance, currency, and local data backups.
        </p>
      </div>

      {/* Profile Section */}
      <GlassCard className="p-5 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Profile</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Shown in your sidebar, mobile header, and Overview greeting.
            </p>
          </div>
          <UserCircle2 className="w-5 h-5 text-indigo-500 shrink-0" />
        </div>

        <form onSubmit={handleProfileSubmit} noValidate className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <UserAvatar
                name={displayName || user?.email?.split('@')[0] || 'Account'}
                color={avatarColor}
                size="lg"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-[240px]">
                  {displayName.trim() || user?.displayName || user?.email?.split('@')[0] || 'Account'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[260px]">
                  {user?.email || 'Synced to Firestore account'}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await logout();
                addToast({
                  title: 'Logged out',
                  message: 'Signed out of your account.',
                  type: 'info',
                });
              }}
              className="self-start sm:self-auto text-rose-500 dark:text-rose-300 border-rose-400/30 hover:bg-rose-500/15"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log out</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-display-name"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Display Name
              </label>
              <input
                id="profile-display-name"
                type="text"
                maxLength={50}
                placeholder="Enter your name (optional)"
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (nameError) setNameError('');
                }}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? 'profile-name-error' : undefined}
                className="input-control w-full h-10 px-3 rounded-xl text-sm"
              />
              {nameError && (
                <p id="profile-name-error" className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                  {nameError}
                </p>
              )}
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Avatar Color
              </span>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {AVATAR_COLORS.map((swatch) => {
                  const selected = avatarColor === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setAvatarColor(swatch.hex)}
                      aria-label={`Select ${swatch.label} avatar color`}
                      aria-pressed={selected}
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-white transition-transform cursor-pointer ${
                        selected
                          ? 'ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-slate-900 scale-110'
                          : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            {displayName.trim() !== '' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDisplayName('');
                  updateProfile({ displayName: '', avatarColor });
                }}
              >
                Clear Name
              </Button>
            )}
            <Button type="submit" size="md">
              Save Profile
            </Button>
          </div>
        </form>
      </GlassCard>

      {/* Theme & Currency */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard className="p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Appearance</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose between light and dark interface themes
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'light' })}
              aria-pressed={theme === 'light'}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                theme === 'light'
                  ? 'border-indigo-400/60 bg-indigo-500/20 text-indigo-900 dark:bg-indigo-500/25 dark:text-cyan-200 shadow-[0_0_18px_-6px_rgba(99,102,241,0.45)]'
                  : 'border-indigo-400/25 bg-indigo-500/8 text-slate-700 dark:text-slate-300 hover:bg-indigo-500/16'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>Light</span>
            </button>

            <button
              type="button"
              onClick={() => updateSettings({ theme: 'dark' })}
              aria-pressed={theme === 'dark'}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'border-indigo-400/60 bg-indigo-500/20 text-indigo-900 dark:bg-indigo-500/25 dark:text-cyan-200 shadow-[0_0_18px_-6px_rgba(99,102,241,0.45)]'
                  : 'border-indigo-400/25 bg-indigo-500/8 text-slate-700 dark:text-slate-300 hover:bg-indigo-500/16'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Dark</span>
            </button>
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Display Currency</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Applies across all balances, charts, and exports
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-currency"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Currency
            </label>
            <select
              id="settings-currency"
              value={currency}
              onChange={(e) => {
                updateSettings({ currency: e.target.value });
                addToast({
                  title: 'Currency updated',
                  message: `Display currency switched to ${e.target.value}.`,
                  type: 'success',
                  duration: 2500,
                });
              }}
              className="input-control w-full h-10 px-3 rounded-xl text-sm"
            >
              {CURRENCIES.map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Preview:{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                <Amount value={125450} />
              </strong>
              <span className="sr-only">{formatCurrency(125450, currency)}</span>
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Backup & Restore */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              JSON Backup & Restore
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your data is stored securely under your Firestore account (<code>users/{user?.uid}</code>). Export a JSON backup anytime or restore from a file.
            </p>
          </div>
          <Database className="w-5 h-5 text-indigo-500 shrink-0" />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={handleExportJson}>
            <Download className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </Button>

          <input
            ref={fileInputRef}
            id="backup-file-input"
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="sr-only"
          />
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
            <Upload className="w-4 h-4" />
            <span>Import JSON Backup</span>
          </Button>
        </div>

        {importError && (
          <p
            role="alert"
            className="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900"
          >
            {importError}
          </p>
        )}
      </GlassCard>

      {/* Sample Data & Reset */}
      <GlassCard className="p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Data Management</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Currently storing {transactions.length} transactions, {goals.length} savings goals, and{' '}
            {recurringRules.length} recurring rules in Firestore.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={handleLoadSample}>
            <RotateCcw className="w-4 h-4" />
            <span>Load Sample Data</span>
          </Button>

          <Button variant="danger" onClick={() => setIsResetModalOpen(true)}>
            <Trash2 className="w-4 h-4" />
            <span>Reset All Data</span>
          </Button>
        </div>
      </GlassCard>

      <ConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={resetAllData}
        title="Reset All Financial Data?"
        message="This will permanently clear all transactions, budgets, savings goals, and recurring schedules stored in your browser. Consider exporting a JSON backup first."
        confirmLabel="Yes, Reset Data"
        variant="danger"
      />

      <ConfirmModal
        isOpen={isSampleModalOpen}
        onClose={() => setIsSampleModalOpen(false)}
        onConfirm={loadSampleData}
        title="Replace With Sample Data?"
        message="Loading sample data will overwrite your current transactions, budgets, and goals with 6 months of demo data."
        confirmLabel="Load Sample Data"
        variant="primary"
      />
    </div>
  );
}

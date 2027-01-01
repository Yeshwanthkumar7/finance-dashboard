import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Cloud,
  EyeOff,
  Lock,
  PiggyBank,
  Repeat,
  ShieldCheck,
  Target,
  Wallet,
} from 'lucide-react';
import { AnimatedBackdrop } from '../components/layout/AnimatedBackdrop';
import { BrandMark } from '../components/layout/Sidebar';
import { getButtonClasses } from '../components/ui/Button';
import { GlassCard } from '../components/ui/GlassCard';

const FEATURES = [
  {
    icon: Wallet,
    title: 'Real-Time Cash Flow',
    description:
      'Track net balance, monthly income, spending trends, and savings rate with animated charts.',
    accent: 'text-indigo-300 bg-indigo-500/20 border-indigo-400/30',
  },
  {
    icon: Repeat,
    title: 'Recurring Bills Engine',
    description:
      'Automate monthly rent, salaries, and subscriptions with zero duplicates and upcoming due alerts.',
    accent: 'text-cyan-300 bg-cyan-500/20 border-cyan-400/30',
  },
  {
    icon: PiggyBank,
    title: 'Smart Monthly Budgets',
    description:
      'Set category limits with amber warnings at 80% and instant alerts if spending crosses 100%.',
    accent: 'text-violet-300 bg-violet-500/20 border-violet-400/30',
  },
  {
    icon: Target,
    title: 'Visual Savings Goals',
    description:
      'Create target milestones with animated progress rings and quick-add contributions.',
    accent: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/30',
  },
  {
    icon: BarChart3,
    title: 'Month-over-Month Reports',
    description:
      'Compare any two months side by side, inspect top categories, and export clean CSV statements.',
    accent: 'text-amber-300 bg-amber-500/20 border-amber-400/30',
  },
  {
    icon: EyeOff,
    title: 'Privacy Mode & Alerts',
    description:
      'Blur every monetary figure with one click and receive proactive bill and budget notifications.',
    accent: 'text-rose-300 bg-rose-500/20 border-rose-400/30',
  },
];

export function WelcomePage() {
  return (
    <div className="relative min-h-dvh flex flex-col">
      <AnimatedBackdrop />

      {/* Public Header */}
      <header className="sticky top-0 z-30 nav-frosted border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/welcome" className="flex items-center gap-2.5 shrink-0">
            <BrandMark size={34} />
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              Monetra
            </span>
          </Link>

          <nav aria-label="Welcome navigation" className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/login"
              className={getButtonClasses({ variant: 'outline', size: 'sm' })}
            >
              Login
            </Link>
            <Link
              to="/register"
              className={getButtonClasses({ variant: 'primary', size: 'sm' })}
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-xs font-semibold text-indigo-200">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-300" />
                <span>Private Cloud Ledger • Powered by Firebase</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
                Master your cash flow with{' '}
                <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                  effortless clarity.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
                Monetra brings together daily transactions, recurring bill reminders, category
                budgets, savings rings, and monthly comparisons in one calm, frosted-glass workspace
                synced privately to your account.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/register"
                  className={getButtonClasses({ variant: 'primary', size: 'lg' })}
                >
                  <span>Create Free Account</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className={getButtonClasses({ variant: 'outline', size: 'lg' })}
                >
                  Login to Account
                </Link>
              </div>

              {/* Mobile quick anchor links */}
              <div className="flex sm:hidden items-center gap-4 text-xs font-semibold text-indigo-200 pt-1">
                <a href="#features" className="underline underline-offset-4">
                  Explore Features
                </a>
                <a href="#about" className="underline underline-offset-4">
                  About Monetra
                </a>
              </div>
            </motion.div>

            {/* Visual Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
                <div className="hero-vault-card rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[11px] uppercase tracking-widest text-indigo-200/80">
                      Net Balance Preview
                    </span>
                    <span className="font-mono-tech px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[11px]">
                      INR
                    </span>
                  </div>
                  <p className="text-3xl font-extrabold text-white tabular-nums">₹3,31,457</p>
                  <div className="h-2 rounded-full bg-white/15 overflow-hidden flex">
                    <div className="w-[68%] bg-gradient-to-r from-emerald-400 to-teal-300" />
                    <div className="w-[32%] bg-rose-400/85" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-400/25 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Budgets</span>
                      <Bell className="w-3.5 h-3.5 text-amber-300" />
                    </div>
                    <p className="text-sm font-bold text-white">80% Alert Ready</p>
                    <div className="h-1.5 rounded-full bg-indigo-950/70 overflow-hidden">
                      <div className="w-4/5 h-full rounded-full bg-amber-400" />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-400/25 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Cloud Sync</span>
                      <Cloud className="w-3.5 h-3.5 text-cyan-300" />
                    </div>
                    <p className="text-sm font-bold text-white">Private Vault</p>
                    <p className="text-[11px] text-slate-400">Per-user Firestore</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 scroll-mt-16">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-cyan-300">
              Features
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Everything you need to run your personal finances
            </h2>
            <p className="text-sm text-slate-300">
              Designed to feel calm, fast, and dependable on every screen size.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <GlassCard
                  key={feature.title}
                  interactive
                  delay={idx * 0.04}
                  className="p-5 space-y-3"
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${feature.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">{feature.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{feature.description}</p>
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 scroll-mt-16">
          <GlassCard className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-indigo-300">
                About Monetra
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                Built for privacy, clarity, and multi-device speed
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Each account in Monetra stores its own transactions, budgets, savings goals, and
                recurring schedules securely under its own isolated Firestore record—protected by
                authentication and strict per-user security rules. Start with a clean slate,
                import or export backups anytime, and keep your figures private with one-click blur.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/register"
                  className={getButtonClasses({ variant: 'primary', size: 'md' })}
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className={getButtonClasses({ variant: 'outline', size: 'md' })}
                >
                  Sign In
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-3">
              <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-400/25 flex items-start gap-3">
                <Lock className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-white">Strict Per-User Isolation</p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Security rules ensure only the signed-in user UID can access their financial data.
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-400/25 flex items-start gap-3">
                <Cloud className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-white">Instant Cloud Persistence</p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Sign in from desktop or mobile and pick up right where you left off.
                  </p>
                </div>
              </div>
            </div>
          </GlassCard>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-indigo-400/20 py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <BrandMark size={24} />
            <span className="font-semibold text-slate-200">Monetra</span>
            <span>• Personal Finance Dashboard</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <Link to="/login" className="hover:text-white transition-colors">
              Login
            </Link>
            <Link to="/register" className="hover:text-white transition-colors">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

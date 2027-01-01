import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { AnimatedBackdrop } from '../components/layout/AnimatedBackdrop';
import { getButtonClasses } from '../components/ui/Button';
import { GlassCard } from '../components/ui/GlassCard';

export function NotFoundPage({ isLoggedOut = false }) {
  const target = isLoggedOut ? '/welcome' : '/';
  const label = isLoggedOut ? 'Back to Welcome' : 'Back to Dashboard';

  return (
    <div className="relative min-h-[70dvh] flex items-center justify-center px-4 py-12">
      {isLoggedOut && <AnimatedBackdrop />}
      <GlassCard className="max-w-md w-full p-8 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-indigo-400/30 text-indigo-400 flex items-center justify-center">
          <Compass className="w-7 h-7" />
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">
            Error 404
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Page not found
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            The route you requested doesn&apos;t exist or may have been moved.
          </p>
        </div>

        <Link to={target} className={getButtonClasses({ variant: 'primary', size: 'md' })}>
          <ArrowLeft className="w-4 h-4" />
          <span>{label}</span>
        </Link>
      </GlassCard>
    </div>
  );
}

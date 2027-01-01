import { motion } from 'framer-motion';
import { useReducedMotionPreference } from '../../hooks/useReducedMotion';
import { AnimatedBackdrop } from '../layout/AnimatedBackdrop';
import { BrandMark } from '../layout/Sidebar';

export function SplashScreen() {
  const prefersReduced = useReducedMotionPreference();

  return (
    <div className="relative min-h-dvh flex flex-col items-center justify-center px-6 overflow-hidden">
      <AnimatedBackdrop />

      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: prefersReduced ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center gap-5"
      >
        <div className="relative">
          {!prefersReduced && (
            <motion.span
              animate={{ scale: [1, 1.24, 1], opacity: [0.45, 0.12, 0.45] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-indigo-500/40 via-violet-500/35 to-cyan-400/30 blur-xl"
              aria-hidden="true"
            />
          )}
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="relative"
          >
            <BrandMark size={68} />
          </motion.div>
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Monetra
          </h1>
          <p className="text-xs sm:text-sm font-medium text-indigo-200/80">
            Personal Finance &amp; Cash Flow Ledger
          </p>
        </div>

        <div className="w-44 space-y-2 pt-1">
          <div className="h-1.5 rounded-full bg-indigo-950/80 border border-indigo-400/25 overflow-hidden">
            <motion.div
              initial={{ width: prefersReduced ? '100%' : '8%' }}
              animate={{ width: '100%' }}
              transition={{ duration: prefersReduced ? 0 : 1.85, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400"
            />
          </div>
          <p className="font-mono-tech text-[11px] text-indigo-200/70">
            Verifying session...
          </p>
        </div>
      </motion.div>
    </div>
  );
}

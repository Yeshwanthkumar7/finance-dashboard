import { motion } from 'framer-motion';

export function ProgressBar({ percentage = 0, status = 'normal', heightClass = 'h-2.5' }) {
  const clamped = Math.max(0, Math.min(percentage, 100));

  const barColors = {
    normal: 'bg-gradient-to-r from-indigo-500 via-indigo-500 to-violet-500',
    warning: 'bg-gradient-to-r from-amber-400 to-amber-500',
    danger: 'bg-gradient-to-r from-rose-500 to-red-600',
    success: 'bg-gradient-to-r from-emerald-500 to-teal-500',
  };

  return (
    <div
      className={`w-full ${heightClass} progress-bar-track rounded-full bg-slate-200/80 dark:bg-slate-800/90`}
      role="progressbar"
      aria-valuenow={Math.round(percentage)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
        className={`h-full rounded-full progress-bar-fill ${barColors[status] || barColors.normal}`}
      />
    </div>
  );
}

import { forwardRef } from 'react';

const VARIANT_CLASSES = {
  primary:
    'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-[0_1px_2px_rgba(0,0,0,0.2),0_6px_20px_-6px_rgba(99,102,241,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] border border-indigo-400/30',
  secondary:
    'bg-indigo-500/14 hover:bg-indigo-500/22 text-slate-900 dark:bg-indigo-400/14 dark:hover:bg-indigo-400/24 dark:text-slate-100 border border-indigo-400/28 dark:border-indigo-300/25 backdrop-blur-md shadow-2xs',
  outline:
    'bg-indigo-500/10 hover:bg-indigo-500/18 text-slate-900 dark:bg-indigo-950/55 dark:hover:bg-indigo-900/60 dark:text-slate-100 border border-indigo-400/30 dark:border-indigo-400/28 backdrop-blur-md shadow-2xs',
  ghost:
    'bg-transparent hover:bg-indigo-500/14 dark:hover:bg-indigo-400/16 text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white border border-transparent',
  danger:
    'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-[0_6px_18px_-6px_rgba(225,29,72,0.55),inset_0_1px_0_rgba(255,255,255,0.18)] border border-rose-400/30',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-5 text-sm rounded-xl gap-2',
};

export function getButtonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  return `inline-flex items-center justify-center font-semibold tracking-[-0.01em] transition-all duration-150 cursor-pointer select-none active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;
}

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', className = '', type = 'button', children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={getButtonClasses({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
});

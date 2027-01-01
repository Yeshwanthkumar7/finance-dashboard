import { motion } from 'framer-motion';

export function GlassCard({
  children,
  className = '',
  interactive = false,
  delay = 0,
  as = 'div',
  ...props
}) {
  const Component = motion[as] || motion.div;

  return (
    <Component
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={interactive ? { y: -2, transition: { duration: 0.16, ease: 'easeOut' } } : undefined}
      className={`glass-card rounded-2xl ${
        interactive ? 'glass-card-interactive' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

import { User } from 'lucide-react';

export function getInitials(name = '') {
  const cleaned = name.trim();
  if (!cleaned) return '';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserAvatar({ name = '', color = '#6366f1', size = 'md', className = '' }) {
  const initials = getInitials(name);
  const sizeClasses = {
    sm: 'w-7 h-7 text-[11px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-base',
  }[size] || 'w-9 h-9 text-xs';

  return (
    <div
      className={`${sizeClasses} rounded-full flex items-center justify-center font-bold text-white shrink-0 shadow-sm border border-white/25 select-none ${className}`}
      style={{ backgroundColor: color || '#6366f1' }}
      aria-hidden="true"
    >
      {initials ? initials : <User className={size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5'} />}
    </div>
  );
}

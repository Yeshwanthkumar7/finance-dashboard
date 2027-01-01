import { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function SidebarTooltip({ label, show = false, children }) {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);

  const open = useCallback(() => {
    if (!show || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
    setVisible(true);
  }, [show]);

  const close = useCallback(() => {
    setVisible(false);
  }, []);

  if (!show) return children;

  return (
    <div
      ref={triggerRef}
      onMouseEnter={open}
      onMouseLeave={close}
      onFocus={open}
      onBlur={close}
      className="flex items-center justify-center"
    >
      {children}
      {visible &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="tooltip"
            style={{ top: pos.top, left: pos.left, transform: 'translateY(-50%)' }}
            className="pointer-events-none fixed z-50 px-2.5 py-1.5 rounded-lg popover-surface text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap shadow-lg"
          >
            {label}
          </div>,
          document.body
        )}
    </div>
  );
}

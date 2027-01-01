export function AnimatedBackdrop() {
  return (
    <div
      className="animated-backdrop fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Slow Floating Indigo, Purple & Cyan Glows */}
      <div className="aurora-orb aurora-orb-1" />
      <div className="aurora-orb aurora-orb-2" />
      <div className="aurora-orb aurora-orb-3" />

      {/* Subtle Architectural Grid Mask */}
      <div className="backdrop-grid" />
    </div>
  );
}

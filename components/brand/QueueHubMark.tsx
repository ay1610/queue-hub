/**
 * Queue Hub's mark: one film frame with sprocket holes, its corner punched, a cobalt tape flag on top.
 * Colours come from the bench tokens, so it follows the theme. app/icon.svg is the same drawing with fixed colours.
 */
export function QueueHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden focusable="false">
      <rect x="2" y="2" width="28" height="28" fill="var(--bench-ink)" />
      {[5, 11.5, 18, 24.5].map((y) => (
        <g key={y} fill="var(--bench-ground)">
          <rect x="4" y={y} width="3" height="3.5" rx="0.75" />
          <rect x="25" y={y} width="3" height="3.5" rx="0.75" />
        </g>
      ))}
      <path d="M9.5 6 H20 L22.5 8.5 V26 H9.5 Z" fill="var(--bench-ground)" />
      <path d="M8 4.5 H18 V10 L13 8.25 L8 10 Z" fill="var(--bench-cobalt)" />
    </svg>
  );
}

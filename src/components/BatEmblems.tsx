interface IconProps {
  className?: string;
}

/** Original 4-point stealth throwing-star / blade crest (zero trademarked shapes). */
export function BladeStar({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 1.5L19.6 12.4L30.5 16L19.6 19.6L16 30.5L12.4 19.6L1.5 16L12.4 12.4L16 1.5Z"
        fill="currentColor"
      />
      <path
        d="M16 8.5L17.9 14.1L23.5 16L17.9 17.9L16 23.5L14.1 17.9L8.5 16L14.1 14.1L16 8.5Z"
        fill="var(--bg)"
      />
      <circle cx="16" cy="16" r="1.7" fill="currentColor" />
    </svg>
  );
}

/** Original angular stealth-wing emblem inspired by tactical armor & blades. */
export function StealthCrest({ className = "h-5 w-9" }: IconProps) {
  return (
    <svg
      viewBox="0 0 72 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2 8L20 12L28 4L32 10L36 2L40 10L44 4L52 12L70 8L58 19L45 18L36 26L27 18L14 19L2 8Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Architectural horizontal divider anchored by a centered blade-star mark. */
export function BladeDivider({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center gap-4 text-[var(--accent)] ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--line-strong)] to-[var(--accent)]/60" />
      <BladeStar className="h-4 w-4 opacity-90" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[var(--line-strong)] to-[var(--accent)]/60" />
    </div>
  );
}

/** Subtle tactical sonar / vehicle-HUD geometry floating behind Hero or Arsenal stages. */
export function TacticalBackdrop({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 700"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Concentric armored radar arcs */}
      <circle cx="900" cy="360" r="220" stroke="var(--accent)" strokeOpacity="0.1" strokeWidth="1" />
      <circle
        cx="900"
        cy="360"
        r="340"
        stroke="var(--accent)"
        strokeOpacity="0.07"
        strokeDasharray="6 10"
        strokeWidth="1"
      />
      <circle cx="900" cy="360" r="460" stroke="var(--accent)" strokeOpacity="0.05" strokeWidth="1" />
      {/* Angular stealth armor seams */}
      <path d="M0 540L320 380L640 380L820 560L1200 560" stroke="var(--accent)" strokeOpacity="0.09" strokeWidth="1" />
      <path d="M120 0L290 170L960 170" stroke="var(--accent)" strokeOpacity="0.06" strokeWidth="1" />
      {/* Fine crosshair reticles */}
      <line x1="900" y1="80" x2="900" y2="640" stroke="var(--accent)" strokeOpacity="0.05" strokeWidth="1" />
      <line x1="600" y1="360" x2="1180" y2="360" stroke="var(--accent)" strokeOpacity="0.05" strokeWidth="1" />
      {/* Subtle faceted angular chassis silhouette linework */}
      <path
        d="M140 590L245 555L360 555L445 520L610 520L710 560L830 560L890 590"
        stroke="var(--accent)"
        strokeOpacity="0.08"
        strokeWidth="1.2"
      />
    </svg>
  );
}

import React from 'react';

interface MoonPhaseVisualProps {
  /** Cycle progress from 0 (New Moon) to 0.5 (Full Moon) to 1 (Next New Moon) */
  cycleProgress: number;
  size?: number;
  className?: string;
}

/**
 * Renders an astronomically accurate lunar phase disc in crisp SVG.
 * Works cleanly at both small calendar cell sizes (18px) and observatory sizes (96px+).
 */
export const MoonPhaseVisual: React.FC<MoonPhaseVisualProps> = ({
  cycleProgress,
  size = 48,
  className = '',
}) => {
  const p = ((cycleProgress % 1) + 1) % 1;
  const r = 42;
  const cx = 50;
  const cy = 50;

  // Illumination fraction: 0 at new moon, 1 at full moon
  const theta = p * 2 * Math.PI;
  // rx of the terminator ellipse
  const rx = Math.abs(Math.cos(theta)) * r;

  // Determine lit half and terminator sweep
  // First half (0..0.5): right side is lit (waxing)
  // Second half (0.5..1): left side is lit (waning)
  const isWaxing = p <= 0.5;
  const isGibbous = p > 0.25 && p < 0.75;

  let litPath = '';

  if (p < 0.015 || p > 0.985) {
    // New moon: subtle rim only
    litPath = '';
  } else if (Math.abs(p - 0.5) < 0.015) {
    // Full moon: full circle
    litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  } else if (isWaxing) {
    // Right semicircle is always lit from top to bottom (sweep = 1)
    // Terminator goes from bottom back to top:
    // Crescent (p < 0.25): curves right (sweep = 0)
    // Gibbous (p > 0.25): curves left (sweep = 1)
    const sweepTerminator = isGibbous ? 1 : 0;
    litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepTerminator} ${cx} ${cy - r} Z`;
  } else {
    // Waning: left semicircle is always lit from top to bottom (sweep = 0)
    // Gibbous (p < 0.75): terminator curves right (sweep = 0)
    // Crescent (p > 0.75): terminator curves left (sweep = 1)
    const sweepTerminator = isGibbous ? 0 : 1;
    litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepTerminator} ${cx} ${cy - r} Z`;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
    >
      {/* Unlit lunar shadow sphere */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="#1E293B"
        stroke="#475569"
        strokeWidth="2.5"
      />
      {/* Lit lunar surface */}
      {litPath && (
        <path
          d={litPath}
          fill="#FEF3C7"
        />
      )}
      {/* Subtle crater texture on larger displays */}
      {size >= 40 && litPath && (
        <g opacity="0.14" fill="#94A3B8">
          <circle cx="42" cy="36" r="5" />
          <circle cx="62" cy="54" r="7" />
          <circle cx="48" cy="66" r="3.5" />
        </g>
      )}
    </svg>
  );
};

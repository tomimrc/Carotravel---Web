import { MOBILE_BREAKPOINT, TABLET_BREAKPOINT } from './motion.config';

/** Clamp a numeric value between two bounds. */
export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Scales a "desktop" motion amplitude down for smaller viewports (FASE 17 —
 * tablet reduces, mobile reduces further). Pass the desktop value; get back
 * what the current viewport should use.
 */
export function responsiveAmplitude(desktopValue: number) {
  if (typeof window === 'undefined') return desktopValue;
  const w = window.innerWidth;
  if (w < MOBILE_BREAKPOINT) return desktopValue * 0.35;
  if (w < TABLET_BREAKPOINT) return desktopValue * 0.65;
  return desktopValue;
}

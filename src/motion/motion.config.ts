/**
 * Motion tokens — the single source of truth for timing, easing and travel
 * distances across the site. Components should pull from here instead of
 * inventing their own numbers, so the whole page reads as one system.
 *
 * `EASE.premium` matches the CSS `--ease-out-expo` custom property in
 * index.css (same curve, two syntaxes) — the two systems (CSS view-timeline
 * reveals + GSAP timelines) still need to feel identical.
 */

export const DURATION = {
  micro: 0.2,
  fast: 0.35,
  normal: 0.6,
  slow: 0.9,
  cinematic: 1.6,
} as const;

export const EASE = {
  standard: 'power2.out',
  premium: 'cubic-bezier(0.16, 1, 0.3, 1)',
  soft: 'power1.inOut',
  scroll: 'none', // scrubbed tweens: no easing of their own, the scrollbar is the easing
} as const;

export const DISTANCE = {
  textReveal: '100%', // SplitText line mask travel
  sectionReveal: 44, // px — matches [data-reveal]'s CSS keyframe
  parallax: {
    background: 12, // % — slow drift
    foreground: 22, // % — faster drift, reads as closer to camera
  },
  imageScale: {
    from: 1.08,
    to: 1,
  },
  pointer: {
    background: 2, // px
    typography: 4, // px
    foreground: 8, // px
  },
} as const;

/** Below this breakpoint, motion intensity steps down (see FASE 17). */
export const MOBILE_BREAKPOINT = 768;
export const TABLET_BREAKPOINT = 1024;

export function isTouchDevice() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: none), (pointer: coarse)').matches;
}

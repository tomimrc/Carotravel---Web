import type Lenis from 'lenis';

/**
 * Module-level handle to the single global Lenis instance created by
 * `SmoothScroll`. Exists so any component can smooth-scroll to an in-page
 * anchor (e.g. the journey's "Ver experiencia" CTA → its card below) through
 * Lenis's own `scrollTo`, instead of the browser's native `scrollIntoView`
 * fighting Lenis's rAF-driven scroll position and producing a jank/snap-back.
 */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis(): Lenis | null {
  return instance;
}

import { useEffect, useState } from 'react';

/**
 * `prefers-reduced-motion` for GSAP components. framer-motion's own
 * `useReducedMotion` (used elsewhere in the app) already covers its trees —
 * this is the GSAP-side equivalent so `src/motion/*` and
 * `src/components/motion/*` don't import framer-motion just for this check.
 * SSR-safe: defaults to `false` (motion on) until the client mounts, matching
 * the "base state is fully visible/animated, JS only enhances" pattern used
 * by the rest of the reveal system.
 */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

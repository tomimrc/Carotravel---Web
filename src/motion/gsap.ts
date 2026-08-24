/**
 * Single place that touches `gsap.registerPlugin` for the plugins every GSAP
 * consumer needs (ScrollTrigger). Every component imports `gsap` from here
 * instead of `'gsap'` directly, so registration only ever runs once and stays
 * out of component bodies (which re-run under React Strict Mode's
 * double-invoke). SplitText is registered separately (see `gsapSplitText.ts`)
 * since only `RevealText` needs it — bundling it here would ship it to every
 * page that uses GSAP at all, not just the ones doing text-splitting.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

/**
 * Single place that touches `gsap.registerPlugin`. Every component that needs
 * ScrollTrigger/SplitText/MotionPathPlugin imports `gsap` from here instead of
 * `'gsap'` directly, so registration only ever runs once and stays out of
 * component bodies (which re-run under React Strict Mode's double-invoke).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);
}

export { gsap, ScrollTrigger, SplitText, MotionPathPlugin };

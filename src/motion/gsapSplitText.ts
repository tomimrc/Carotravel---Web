/**
 * SplitText registration, split out of `gsap.ts` — only `RevealText` needs
 * this plugin, so only pages that render a `RevealText` should pay for it.
 */
import { gsap } from '@/motion/gsap';
import { SplitText } from 'gsap/SplitText';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(SplitText);
}

export { SplitText };

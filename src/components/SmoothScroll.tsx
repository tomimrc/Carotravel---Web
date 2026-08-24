import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/motion/gsap';
import { setLenis } from '@/lib/lenis';

/**
 * Global smooth scroll (Lenis) wired to GSAP ScrollTrigger via the canonical
 * integration: Lenis drives the window scroll, ScrollTrigger updates on every
 * Lenis scroll event, and a single GSAP ticker advances Lenis (no separate rAF
 * loop). Disabled entirely under reduced-motion so those users get native scroll.
 * Client-only (returns null on the server); a leaf component so it never mixes
 * GSAP with the framer-motion trees elsewhere.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(lenis);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}

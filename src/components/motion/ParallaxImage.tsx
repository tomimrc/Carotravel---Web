import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/motion/gsap';
import { useReducedMotion } from '@/motion/useReducedMotion';
import { responsiveAmplitude } from '@/motion/utils';
import { cn } from '@/lib/utils';

interface ParallaxImageProps {
  children: ReactNode;
  className?: string;
  /** % vertical travel at desktop amplitude — scaled down on tablet/mobile. */
  strength?: number;
  /** Disable entirely below this breakpoint instead of scaling down. */
  disableBelow?: number;
}

/**
 * Scroll-tied parallax on a media layer. Transform-only (yPercent), scrubbed
 * against ScrollTrigger — never touches layout properties (FASE 19). The
 * wrapper needs `overflow-hidden` and the child needs to overscan its
 * container (handled by the caller, same pattern as the hero's own inline
 * parallax layers) since this only supplies the vertical travel.
 */
export function ParallaxImage({
  children,
  className,
  strength = 12,
  disableBelow,
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !containerRef.current) return;
      if (disableBelow && window.innerWidth < disableBelow) return;

      const target = containerRef.current.firstElementChild;
      if (!target) return;

      const amplitude = responsiveAmplitude(strength);

      gsap.fromTo(
        target,
        { yPercent: -amplitude / 2 },
        {
          yPercent: amplitude / 2,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    },
    { scope: containerRef, dependencies: [strength, disableBelow, reduced] },
  );

  return (
    <div ref={containerRef} className={cn('relative overflow-hidden', className)}>
      {children}
    </div>
  );
}

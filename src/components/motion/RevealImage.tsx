import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/motion/gsap';
import { DURATION, EASE } from '@/motion/motion.config';
import { useReducedMotion } from '@/motion/useReducedMotion';
import { cn } from '@/lib/utils';

interface RevealImageProps {
  children: ReactNode;
  className?: string;
  /** Initial overscan before it settles to scale(1) — FASE 10 default range. */
  fromScale?: number;
  /** Also reveal a clip-path inset instead of a plain scale-only reveal. */
  clip?: boolean;
  start?: string;
}

/**
 * Overflow-clipped image reveal: the image starts slightly overscanned and
 * settles to its natural scale as it enters the viewport. `fromScale` is
 * exposed per-instance (1.06–1.10 range) specifically so not every image on
 * the page uses the identical value — consistency without monotony (FASE 10).
 */
export function RevealImage({
  children,
  className,
  fromScale = 1.08,
  clip = false,
  start = 'top 88%',
}: RevealImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !containerRef.current) return;
      const media = containerRef.current.querySelector('img, video, [data-reveal-target]');
      if (!media) return;

      gsap.fromTo(
        media,
        {
          scale: fromScale,
          clipPath: clip ? 'inset(8% round 0px)' : undefined,
        },
        {
          scale: 1,
          clipPath: clip ? 'inset(0% round 0px)' : undefined,
          duration: DURATION.cinematic,
          ease: EASE.premium,
          scrollTrigger: {
            trigger: containerRef.current,
            start,
            once: true,
          },
        },
      );
    },
    { scope: containerRef, dependencies: [fromScale, clip, start, reduced] },
  );

  return (
    <div ref={containerRef} className={cn('overflow-hidden', className)}>
      {children}
    </div>
  );
}

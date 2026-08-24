import { useRef, type ElementType, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/motion/gsap';
import { SplitText } from '@/motion/gsapSplitText';
import { DURATION, EASE } from '@/motion/motion.config';
import { useReducedMotion } from '@/motion/useReducedMotion';

type SplitType = 'lines' | 'words' | 'chars';

interface RevealTextProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Default 'lines' — headings split by line with a masked rise (FASE 9). */
  type?: SplitType;
  /** Plays once the element enters the viewport, not on a scrub. */
  start?: string;
  delay?: number;
  stagger?: number;
}

const SPLIT_TYPE_MAP: Record<SplitType, string> = {
  lines: 'lines',
  words: 'lines,words',
  chars: 'lines,words,chars',
};

/**
 * SplitText-based reveal for headings/copy. Masks each line and animates it
 * up into place — the RevealImage/RevealText pairing that reads as "resolving
 * into view" rather than a plain fade. Uses `autoSplit` so the split
 * re-measures itself across resize/font-load instead of freezing stale line
 * breaks (FASE 21). Reduced motion / no-JS: text is simply visible, no split.
 */
export function RevealText({
  children,
  as: Tag = 'div',
  className,
  type = 'lines',
  start = 'top 85%',
  delay = 0,
  stagger = 0.06,
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !ref.current) return;

      const split = SplitText.create(ref.current, {
        type: SPLIT_TYPE_MAP[type],
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) => {
          const targets = type === 'lines' ? self.lines : type === 'words' ? self.words : self.chars;
          return gsap.fromTo(
            targets,
            { yPercent: 110, autoAlpha: 0 },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: DURATION.slow,
              ease: EASE.premium,
              stagger,
              delay,
              scrollTrigger: {
                trigger: ref.current,
                start,
                once: true,
              },
            },
          );
        },
      });

      return () => split.revert();
    },
    { scope: ref, dependencies: [type, start, delay, stagger, reduced] },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

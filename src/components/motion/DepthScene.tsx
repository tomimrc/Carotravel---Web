import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/motion/gsap';
import { DURATION, DISTANCE, EASE } from '@/motion/motion.config';
import { isTouchDevice } from '@/motion/motion.config';
import { useReducedMotion } from '@/motion/useReducedMotion';
import { cn } from '@/lib/utils';

interface DepthSceneProps {
  /** z1 — full-bleed background media (photo/video). Caller supplies the layer. */
  background: ReactNode;
  /**
   * Decorative giant type/mark sitting BEHIND the foreground subject, so the
   * foreground physically occludes it (the "Text Behind Subject" effect).
   * Distinct from `heading`/`description`/`cta`, which are the real,
   * always-legible copy and always render on top of everything, including
   * the foreground — this layer is purely a visual flourish.
   */
  midground?: ReactNode;
  /** z3 — transparent foreground element that physically occludes the type. */
  foreground?: ReactNode;
  /** z2 extra — dark scrim(s)/gradients for legibility, above bg, below type. */
  overlay?: ReactNode;
  eyebrow?: ReactNode;
  heading: ReactNode;
  description?: ReactNode;
  cta?: ReactNode;
  /** Anything else that belongs in the copy block (trust line, meta row…). */
  after?: ReactNode;
  /**
   * Content that must NEVER be occluded — always renders above `foreground`,
   * in its own independently-positioned layer. Use this for anything with a
   * real job (a CTA button, a form) when `foreground` is a photographic
   * cutout: unlike `heading`/`description`, which can afford to sit behind a
   * real subject as a stylistic "Text Behind Subject" moment, actionable UI
   * going fully invisible under an opaque part of the photo is a bug, not a
   * look. Position it via `frontContentClassName` (defaults to the same
   * spot as `contentClassName` if unset).
   */
  frontContent?: ReactNode;
  align?: 'end' | 'center' | 'start';
  minHeightClassName?: string;
  className?: string;
  contentClassName?: string;
  frontContentClassName?: string;
  backgroundClassName?: string;
  foregroundClassName?: string;
  midgroundClassName?: string;
  /** % scroll-scrub travel; 0 disables that layer's scroll parallax. */
  parallaxStrength?: { background?: number; foreground?: number; typography?: number };
  /** Pointer-driven micro-parallax (desktop only) — FASE 8. */
  pointerParallax?: boolean;
}

/**
 * Layered Depth Typography stage: z1 background, z2 typography, z3
 * transparent foreground subject, z4 UI/scrim. Reusable for both the Hero
 * (FASE 6-8) and the Footer's closing moment (FASE 16).
 *
 * Intro timeline plays once on mount (background settle → foreground reveal →
 * heading → eyebrow → description → cta), scroll parallax staggers the three
 * visual layers at different speeds while the scene leaves the viewport, and
 * an optional sub-pixel pointer parallax adds depth on precise pointers.
 * Reduced motion: every layer renders at rest, fully visible, no listeners.
 */
export function DepthScene({
  background,
  midground,
  foreground,
  overlay,
  eyebrow,
  heading,
  description,
  cta,
  after,
  frontContent,
  align = 'end',
  minHeightClassName = 'min-h-[100svh]',
  className,
  contentClassName,
  frontContentClassName,
  backgroundClassName,
  foregroundClassName,
  midgroundClassName,
  parallaxStrength,
  pointerParallax = true,
}: DepthSceneProps) {
  const rootRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const midLayerRef = useRef<HTMLDivElement>(null);
  const fgLayerRef = useRef<HTMLDivElement>(null);
  const typeLayerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const bgStrength = parallaxStrength?.background ?? DISTANCE.parallax.background;
  const fgStrength = parallaxStrength?.foreground ?? DISTANCE.parallax.foreground;

  useGSAP(
    () => {
      if (reduced || !rootRef.current) return;

      const bg = bgLayerRef.current;
      const mid = midLayerRef.current;
      const fg = fgLayerRef.current;
      const type = typeLayerRef.current;
      const eyebrowEl = type?.querySelector<HTMLElement>('[data-depth-eyebrow]');
      const headingEl = type?.querySelector<HTMLElement>('[data-depth-heading]');
      // Scoped to the whole scene, not just `type` — `frontContent` (e.g. the
      // CTA) lives in its own sibling layer above the foreground, but still
      // fades in as part of the same intro beat via the same data attribute.
      const restEls = rootRef.current?.querySelectorAll<HTMLElement>('[data-depth-rest]');

      // ── Intro timeline (FASE 6): background settle → foreground → heading
      // (SplitText line reveal) → eyebrow → description/cta stagger.
      const tl = gsap.timeline({ defaults: { ease: EASE.premium } });

      if (bg) tl.fromTo(bg, { scale: 1.12 }, { scale: 1, duration: DURATION.cinematic }, 0);
      if (mid) tl.fromTo(mid, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: DURATION.slow }, 0.15);
      if (fg) tl.fromTo(fg, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: DURATION.slow }, 0.25);

      // A plain mask + rise on the whole heading, not a per-line SplitText
      // reveal. SplitText's line-splitting was intermittently corrupting the
      // heading down to its first line on this page — some re-render after
      // mount was fighting its DOM mutation in a way that never fully
      // resolved (tried the React-recommended `onSplit` pattern, forcing
      // `text-wrap: normal` against the global `balance` rule, deferring to
      // `document.fonts.ready` — none of it was reliable). Losing the
      // per-line stagger is a fair trade for a heading that never silently
      // loses text.
      if (headingEl) {
        tl.fromTo(
          headingEl,
          { yPercent: 40, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, duration: DURATION.slow, ease: EASE.premium },
          0.45,
        );
      }
      if (eyebrowEl) {
        tl.fromTo(eyebrowEl, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: DURATION.normal }, 0.3);
      }
      if (restEls?.length) {
        tl.fromTo(
          restEls,
          { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, duration: DURATION.normal, stagger: 0.08 },
          0.75,
        );
      }

      // ── Scroll depth (FASE 7): each layer drifts at a different speed as
      // the scene leaves the viewport. transform-only, scrubbed.
      if (bg && bgStrength) {
        gsap.to(bg, {
          yPercent: bgStrength,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: { trigger: rootRef.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      }
      if (type) {
        gsap.to(type, {
          yPercent: 14,
          autoAlpha: 0.2,
          ease: 'none',
          scrollTrigger: { trigger: rootRef.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      }
      if (fg && fgStrength) {
        gsap.to(fg, {
          yPercent: fgStrength,
          ease: 'none',
          scrollTrigger: { trigger: rootRef.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      }
      if (mid) {
        gsap.to(mid, {
          yPercent: (bgStrength + fgStrength) / 2,
          ease: 'none',
          scrollTrigger: { trigger: rootRef.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      }

      // ── Pointer parallax (FASE 8): desktop/precise-pointer only, extremely
      // subtle. quickTo avoids re-creating tweens on every mousemove.
      if (pointerParallax && !isTouchDevice() && rootRef.current) {
        const layers: [HTMLElement | null, number][] = [
          [bg, DISTANCE.pointer.background],
          [type, DISTANCE.pointer.typography],
          [mid, (DISTANCE.pointer.background + DISTANCE.pointer.foreground) / 2],
          [fg, DISTANCE.pointer.foreground],
        ];
        const setters = layers
          .filter(([el]) => el)
          .map(([el, amp]) => ({
            x: gsap.quickTo(el, 'x', { duration: 0.9, ease: EASE.soft }),
            y: gsap.quickTo(el, 'y', { duration: 0.9, ease: EASE.soft }),
            amp,
          }));

        const onMove = (e: MouseEvent) => {
          const rect = rootRef.current!.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          setters.forEach(({ x, y, amp }) => {
            x(px * amp);
            y(py * amp);
          });
        };
        rootRef.current.addEventListener('mousemove', onMove);
        return () => rootRef.current?.removeEventListener('mousemove', onMove);
      }
    },
    { scope: rootRef, dependencies: [reduced, bgStrength, fgStrength, pointerParallax] },
  );

  const alignClass = align === 'end' ? 'items-end' : align === 'center' ? 'items-center' : 'items-start';

  return (
    <section
      ref={rootRef}
      className={cn('relative isolate flex overflow-hidden', alignClass, minHeightClassName, className)}
    >
      <div
        ref={bgLayerRef}
        className={cn('absolute inset-0 -z-30 will-change-transform', backgroundClassName)}
      >
        {background}
      </div>

      {overlay && (
        <div className="absolute inset-0 -z-20" aria-hidden="true">
          {overlay}
        </div>
      )}

      {midground && (
        <div
          ref={midLayerRef}
          className={cn(
            'pointer-events-none absolute inset-0 z-0 flex items-center justify-center will-change-transform',
            midgroundClassName,
          )}
          aria-hidden="true"
        >
          {midground}
        </div>
      )}

      {foreground && (
        <div
          ref={fgLayerRef}
          className={cn('pointer-events-none absolute inset-x-0 bottom-0 z-10 will-change-transform', foregroundClassName)}
          aria-hidden="true"
        >
          {foreground}
        </div>
      )}

      {/* The real copy. Defaults to z-20 — above the z-10 foreground — so it
          stays legible; pass a lower z-index via `contentClassName` (with a
          higher one on `foregroundClassName`) when the foreground is a real
          photographic cutout meant to occlude it (true Text Behind Subject). */}
      <div
        ref={typeLayerRef}
        className={cn('relative z-20 mx-auto w-full max-w-7xl px-5 md:px-8', contentClassName)}
      >
        {eyebrow && (
          <p data-depth-eyebrow className="kicker">
            {eyebrow}
          </p>
        )}
        <div data-depth-heading>{heading}</div>
        {description && <div data-depth-rest>{description}</div>}
        {cta && <div data-depth-rest>{cta}</div>}
        {after && <div data-depth-rest>{after}</div>}
      </div>

      {/* Always above `foreground`, regardless of how `contentClassName` /
          `foregroundClassName` are tuned above — see the prop doc. Separate
          from `cta`/`after` (those stay in the occludable block above);
          pass anything that must never disappear behind the subject here. */}
      {frontContent && (
        <div
          className={cn(
            'relative z-40 mx-auto w-full max-w-7xl px-5 md:px-8',
            frontContentClassName ?? contentClassName,
          )}
        >
          {frontContent}
        </div>
      )}
    </section>
  );
}

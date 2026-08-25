import type { ReactNode } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/motion/gsap';
import { DURATION, EASE } from '@/motion/motion.config';
import { useReducedMotion } from '@/motion/useReducedMotion';
import { setHeroReady } from '@/motion/heroReady';

/**
 * Hero — a single responsive canvas, not a viewport-height section.
 *
 * Every previous pass at this hero fought the same failure mode: position the
 * text as a percentage of a `100svh`/`min-height` section, and that position
 * (relative to the two composited photos) silently shifts with every change
 * in *window height* — nothing about the actual composition changed, only
 * the accident of how tall the browser happened to be. Percentages tuned
 * against one viewport height broke on the next.
 *
 * The fix is architectural, not another percentage: `.hero-scene` is a
 * single box locked to vitap2's own aspect ratio (2899×1350 — the taller of
 * the two source photos, so it's the one nothing gets cropped against), sized
 * by *width* alone (`aspect-ratio`, no `vh`/`svh` anywhere). vitap1 (the
 * shorter photo, 2899×1086) anchors to its top-left; vitap2 anchors to its
 * bottom-right; the text sits between them at a fixed percentage of that same
 * box. Shrink the window's WIDTH and the whole composition — photos, text,
 * offsets — scales down together, because everything is a fraction of the
 * same box. Shrink its HEIGHT and nothing about the scene moves at all; the
 * page simply scrolls, exactly like any other tall block of content.
 *
 * Typography scales off the box's own inline size via CSS container query
 * units (`cqw`) rather than `vw` — `cqw` stays tied to this component's own
 * width even if it later stops being the full viewport (a redesign narrows
 * it into a column, say), where `vw` would quietly go back to reading the
 * window instead.
 */
interface HeroSceneProps {
  background: string;
  foreground: string;
  /** Swapped in below the `md` breakpoint via `<picture>` — the mobile crops
   * have a different aspect ratio and composition than the desktop photos
   * (see the container's responsive `aspect-ratio` below), not just a
   * smaller version of the same file. */
  backgroundMobile: string;
  foregroundMobile: string;
  eyebrow: ReactNode;
  heading: ReactNode;
  /** Smaller, semibold line under the main heading (e.g. "Tu viaje, resuelto de principio a fin"). */
  headingSub: ReactNode;
  description: ReactNode;
  cta: ReactNode;
}

export function HeroScene({
  background,
  foreground,
  backgroundMobile,
  foregroundMobile,
  eyebrow,
  heading,
  headingSub,
  description,
  cta,
}: HeroSceneProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const bgImgRef = useRef<HTMLImageElement>(null);
  const fgImgRef = useRef<HTMLImageElement>(null);
  const reduced = useReducedMotion();

  // Both photos load together, THEN the copy/CTA appear — not each photo
  // popping in separately with the text already sitting there waiting.
  // `loadedRef` tracks the two <img>s directly (not React state) so a
  // cached/instant load doesn't race the `onLoad` handler being attached;
  // `imagesReady` is what actually drives the reveal below.
  const [imagesReady, setImagesReady] = useState(false);
  const loadedRef = useRef({ bg: false, fg: false });
  const markLoaded = (key: 'bg' | 'fg') => {
    loadedRef.current[key] = true;
    if (loadedRef.current.bg && loadedRef.current.fg) setImagesReady(true);
  };
  useLayoutEffect(() => {
    if (bgImgRef.current?.complete) markLoaded('bg');
    if (fgImgRef.current?.complete) markLoaded('fg');
    // Failsafe: onLoad/onError should always fire, but if a request somehow
    // stalls without either, the hero (headline, CTA, everything) must not
    // stay permanently blank — reveal anyway after a few seconds.
    const failsafe = window.setTimeout(() => setImagesReady(true), 1200);
    return () => window.clearTimeout(failsafe);
  }, []);

  useGSAP(
    () => {
      if (reduced || !sceneRef.current) return;
      const q = gsap.utils.selector(sceneRef);

      // Held hidden the instant this effect can run (client-only — the
      // prerendered/no-JS HTML stays fully visible until here), then
      // revealed on its own short timeline right below — independent of
      // whether the photos have finished loading. The title is the page's
      // LCP candidate: gating it behind a network-bound image fetch (as this
      // used to) can push LCP out by seconds on a slow connection. Plain
      // `opacity` (not `autoAlpha`, which also sets `visibility:hidden`)
      // keeps the element paint-eligible throughout the hide/reveal.
      gsap.set([q('.hero-eyebrow'), q('.hero-title'), q('.hero-content-front')], { opacity: 0 });

      gsap
        .timeline({ defaults: { ease: EASE.premium } })
        .to(q('.hero-eyebrow'), { opacity: 1, duration: DURATION.slow }, 0.15)
        .fromTo(
          q('.hero-title'),
          { y: '60%', opacity: 0 },
          { y: '0%', opacity: 1, duration: DURATION.cinematic, ease: EASE.premium },
          0.15,
        )
        .to(q('.hero-content-front'), { opacity: 1, duration: DURATION.slow }, 0.25);

      // Background parallax: vitap1 scrolls slower than the page (a positive
      // yPercent nudge that partially cancels the section's own upward
      // scroll), so as you scroll through the hero, vitap2 — moving at
      // normal speed, already in front (z-[3]) — visually creeps up and
      // covers more of it. transform-only, scrubbed straight to scroll
      // position (no easing of its own, per FASE 19).
      gsap.to(q('.hero-back'), {
        yPercent: 24,
        ease: 'none',
        scrollTrigger: { trigger: sceneRef.current, start: 'top top', end: 'bottom top', scrub: true },
      });

      // The title gets its OWN depth layer — not tied to vitap2's (implicit,
      // un-parallaxed) speed. `yPercent` here is a separate internal channel
      // from the intro tween's `y: '60%'/'0%'` below (GSAP resolves a
      // percentage `y` to a fixed px offset once, distinct from `yPercent`),
      // so the two compose instead of fighting over the same value.
      gsap.to(q('.hero-title'), {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: { trigger: sceneRef.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    },
    // Runs once on mount, not re-keyed to `imagesReady` — the text/parallax
    // setup above must not replay every time that flips (it used to live in
    // the same effect as the photo zoom-in below, so it re-ran and re-hid
    // already-visible text the moment images finished loading).
    { scope: sceneRef, dependencies: [reduced] },
  );

  // Photo zoom-in — its own effect, separate from the text reveal above, so
  // it can wait for both images to actually be decoded (or the short
  // failsafe) without holding up the LCP text. Animating a scale transform
  // on an image that isn't painted yet has nothing to show anyway.
  useGSAP(
    () => {
      if (reduced || !sceneRef.current || !imagesReady) return;
      const q = gsap.utils.selector(sceneRef);

      gsap
        .timeline({ defaults: { ease: EASE.premium } })
        .fromTo(q('.hero-back'), { scale: 1.08 }, { scale: 1, duration: DURATION.cinematic }, 0)
        .fromTo(q('.hero-front'), { scale: 1.05 }, { scale: 1, duration: DURATION.cinematic }, 0);
    },
    { scope: sceneRef, dependencies: [reduced, imagesReady] },
  );

  // Header/PromoTicker (mounted once, site-wide) hold off too — "las letras
  // y el menú y el resto" all wait on the same signal. Reduced-motion skips
  // the whole gate: nothing here should block content for those users.
  useLayoutEffect(() => {
    if (reduced) return;
    setHeroReady(imagesReady);
    return () => setHeroReady(true);
  }, [reduced, imagesReady]);

  return (
    // Negative top margin cancels <main>'s padding-top (sized for the fixed
    // PromoTicker + Header) so this is the one place on the site those bars
    // float transparently *over* content instead of pushing it down — the
    // Vita-style overlay nav needs actual photography behind it to read.
    <section className="relative -mt-[6.75rem] w-full overflow-hidden bg-canvas md:-mt-[7rem]">
      <div
        ref={sceneRef}
        // Canvas locked to a taller-than-vitap2 ratio (2899/1350 → 2899/1860,
        // ~38% more height total) so the hero deliberately runs past the
        // bottom of the screen — on a viewport shorter than that, the page
        // simply scrolls, which is the whole point of sizing this off width
        // alone rather than any vh/svh. vitap1/vitap2 keep their own
        // top-left/bottom-right anchors unchanged — only the canvas grew,
        // not the images' relationship to it, so vitap2 (bottom-right) just
        // ends up sitting further down than before, still locked to the
        // same corner.
        //
        // Below `md`, the mobile crops have a different intrinsic ratio
        // (750/1363 background, 750/1026 foreground). Same trick as
        // desktop's 2899/1350 → 2899/1860 canvas grow: 750/1781 is taller
        // than the foreground photo's own ratio needs, so the bottom-right
        // anchored foreground just sits further down the (now taller) box —
        // never translated or cropped, since it's never asked to move
        // outside a box exactly its own size. Sized by *width* alone
        // (aspect-ratio, no vh/dvh), same as desktop — grow the device's
        // HEIGHT and this box does not stretch or resize at all; the page
        // just scrolls past it like any other tall block.
        className="hero-scene relative w-full [aspect-ratio:750/1781] [container-type:inline-size] md:[aspect-ratio:2899/1860]"
      >
        <picture>
          <source media="(min-width: 768px)" srcSet={background} />
          <img
            ref={bgImgRef}
            src={backgroundMobile}
            alt=""
            fetchPriority="high"
            loading="eager"
            decoding="async"
            onLoad={() => markLoaded('bg')}
            onError={() => markLoaded('bg')}
            // Same width as hero-front below (both compensate for the
            // scrollbar's width) so the two stay aligned — this one keeps
            // its left-0 anchor and simply grows past the right edge; see
            // hero-front's own comment for why the pairing must match.
            className="hero-back absolute left-0 top-0 z-[1] w-[calc(100%_+_var(--scrollbar-width))] [max-width:none]"
          />
        </picture>

        {/* Legibility scrim — percentages of the scene's own box, not the
            viewport, so it scales with everything else. */}
        <div
          className="absolute inset-0 z-[1]"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(to top, var(--color-canvas) 0%, var(--color-canvas) 14%, color-mix(in oklch, var(--color-canvas) 30%, transparent) 30%, transparent 42%)',
          }}
        />
        <div
          className="absolute inset-x-0 top-0 z-[1] h-[14%] bg-gradient-to-b from-canvas/55 to-transparent"
          aria-hidden="true"
        />

        {/* Layer order (both breakpoints): background mountain (z-[1]) behind
            "Mendoza" (z-[2]) behind the foreground photo (z-[3]) — the title
            is the one element allowed to sit behind the foreground and take
            the graze/occlusion; everything else has a real job and needs to
            stay legible no matter where it lands, so it lives at z-[4].

            Mobile sits at top-[43.2%] — re-tuned to hold the same absolute
            spot each time the canvas height changed (750/1413 → 750/1875 →
            750/1781) — so enough of it clears the foreground photo's opaque
            hillside to still read, given the mobile crop's much smaller
            transparent-sky sliver than desktop's vitap2. Sized much larger
            on mobile too (Vita-style oversized wordmark) — 9cqw reads small
            once cqw is measured against a phone-width container instead of
            a desktop one. */}
        <div className="hero-content absolute left-1/2 top-[43.2%] z-[2] w-[min(90%,64rem)] -translate-x-1/2 -translate-y-1/2 text-center md:top-[44%] md:w-[min(78%,64rem)]">
          <p className="hero-eyebrow kicker justify-center">{eyebrow}</p>
          <h1 className="hero-title mt-[1.2cqw] text-[20cqw] font-bold leading-[0.95] text-ink md:text-[clamp(2.5rem,9cqw,12rem)]">
            {heading}
          </h1>
        </div>

        <picture>
          <source media="(min-width: 768px)" srcSet={foreground} />
          <img
            ref={fgImgRef}
            src={foregroundMobile}
            alt=""
            loading="eager"
            decoding="async"
            onLoad={() => markLoaded('fg')}
            onError={() => markLoaded('fg')}
            // right-0 alone stops at the scrollbar's track (document width),
            // not the window's physical right edge — the negative right
            // offset (the scrollbar's own width, 0 on touch/overlay-
            // scrollbar devices) pushes the photo's right edge the rest of
            // the way to the real edge. Width has to grow by that same
            // amount (not stay w-full) or the extra offset just shifts the
            // whole box right without widening it, pulling its LEFT edge
            // away from hero-back's left-0 edge and visibly desyncing the
            // two photos.
            className="hero-front pointer-events-none absolute bottom-0 right-[calc(-1*var(--scrollbar-width))] z-[3] w-[calc(100%_+_var(--scrollbar-width))] [max-width:none]"
          />
        </picture>

        {/* Mobile anchors this block to the bottom of the (now min-h-dvh)
            screen instead of a top-% of the canvas — Vita-style: just the
            subhead + secondary link sit right above the fold, tight and
            quiet, with the WhatsApp primary CTA hidden (the floating WhatsApp
            FAB already covers that action) and the long description dropped
            since there's no room left once the block sits this low. Desktop
            is unchanged: top-[54%], full copy, both CTAs. */}
        <div className="hero-content-front absolute bottom-[6%] left-1/2 top-auto z-[4] w-[min(78%,64rem)] -translate-x-1/2 text-center md:bottom-auto md:top-[54%]">
          {/* Brighter (text-ink, not text-ink-soft) and tighter (smaller
              gaps, snug leading) — this block sits over variable, often busy
              photography, so it needs more contrast and less visual sprawl
              than a plain body-copy block would. */}
          <p className="text-[clamp(1rem,2.2cqw,2rem)] font-semibold leading-snug text-ink [text-shadow:0_1px_16px_oklch(0.186_0.01_52_/_0.75)]">
            {headingSub}
          </p>
          <p className="measure mx-auto mt-[0.6cqw] hidden text-[clamp(0.95rem,1.6cqw,1.375rem)] leading-snug text-ink [text-shadow:0_1px_16px_oklch(0.186_0.01_52_/_0.75)] md:block">
            {description}
          </p>
          <div className="mt-[1.6cqw] flex flex-col items-center justify-center gap-4 sm:flex-row">{cta}</div>
        </div>
      </div>
    </section>
  );
}

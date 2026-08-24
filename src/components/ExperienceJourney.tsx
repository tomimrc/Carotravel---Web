import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Wine, Mountains, Van, Sparkle, type Icon } from '@phosphor-icons/react';
import { useReducedMotion } from 'framer-motion';
import { gsap } from '@/motion/gsap';
import { AmbientVideo } from '@/components/AmbientVideo';
import type { Experience, ExperienceCategory } from '@/data/experiences';
import { experienceAnchorId } from '@/data/paths';
import type { Locale } from '@/data/site';
import { getLenis } from '@/lib/lenis';

/**
 * Experiences — cinematic scroll-driven journey (GSAP ScrollTrigger).
 *
 * Opens the page directly (no separate title screen): a pinned 100dvh stage
 * over ~6-7 viewport-heights of scroll, scrubbed by scroll (no snapping, no
 * discrete slides). Each experience is a full-screen HERO — background photo
 * (or ambient video loop, when one exists) crossfades + Ken-Burns zooms while
 * the giant ghost word morphs into the next and the hero copy (category, title,
 * summary, CTA) crossfades with a staggered rise. A vertical timeline fills,
 * its active node glowing. There is no separate visible title screen — a
 * persistent header there collided with the first slide's own copy — so the
 * page's required h1 is `sr-only` (SEO/a11y only) and the first slide's copy
 * fades/staggers in on mount, since this is now the first thing visitors see.
 *
 * Two scrims (bottom-up + left-to-right) plus a top vignette keep the copy
 * legible over whatever plays behind it — photo or video, light or dark —
 * and every text node also carries a text-shadow as a second, redundant line
 * of defense against low-contrast frames.
 *
 * Isolated GSAP leaf. Data-driven. Reduced-motion → static, fully visible stack.
 * SSR-safe: every experience's copy and link are in the DOM at first paint.
 */

const CAT_ICON: Record<ExperienceCategory, Icon> = {
  wine: Wine,
  mountain: Mountains,
  transfer: Van,
  bespoke: Sparkle,
};

const GHOST: Record<string, Record<Locale, string>> = {
  fullDayWine: { es: 'BODEGAS', en: 'WINERIES', pt: 'VINÍCOLAS' },
  halfDayWine: { es: 'MEDIO DÍA', en: 'HALF DAY', pt: 'MEIO DIA' },
  highMountain: { es: 'ALTA MONTAÑA', en: 'HIGH ANDES', pt: 'ALTA MONTANHA' },
  ucoValley: { es: 'VALLE DE UCO', en: 'UCO VALLEY', pt: 'VALE DE UCO' },
  lasLenas: { es: 'LAS LEÑAS', en: 'LAS LEÑAS', pt: 'LAS LEÑAS' },
  bespoke: { es: 'A MEDIDA', en: 'BESPOKE', pt: 'SOB MEDIDA' },
};

const GLOW = '0 0 22px 3px oklch(0.672 0.15 46 / 0.55)';
const GLOW_OFF = '0 0 0px 0px oklch(0.672 0.15 46 / 0)';

function ghostWord(exp: Experience, locale: Locale) {
  return GHOST[exp.i18nKey]?.[locale] ?? exp.i18nKey;
}

// The sticky header (~72-88px depending on scroll state) plus a little air,
// so the target card doesn't land flush under it.
const ANCHOR_OFFSET = -96;

/**
 * "Ver experiencia" scrolls to the matching card in the catalogue grid
 * further down this same page (there is no standalone detail route). Routed
 * through Lenis's own `scrollTo` when available — mixing native
 * `scrollIntoView` with Lenis's rAF-driven scroll position causes jank/snap-
 * back — falling back to native smooth scroll when Lenis is off (reduced
 * motion) or hasn't mounted yet.
 */
function scrollToExperience(i18nKey: string, e: MouseEvent) {
  e.preventDefault();
  const el = document.getElementById(experienceAnchorId(i18nKey));
  if (!el) return;
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(el, { offset: ANCHOR_OFFSET, duration: 1.2 });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY + ANCHOR_OFFSET;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

export function ExperienceJourney({
  experiences,
  locale,
}: {
  experiences: Experience[];
  locale: Locale;
}) {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLDivElement>(null);
  const total = experiences.length;
  // Which slides get to fetch/play their video. Only the current slide plus
  // its immediate neighbours (previous + next) — every AmbientVideo instance
  // is mounted for the whole journey from the start, so without this every
  // clip would start downloading and decoding at once on page load. Keeping
  // the next neighbour "warm" also means a clip already has a head start by
  // the time the visitor actually scrolls to it, instead of arriving cold.
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (reduce || !rootRef.current) return;

    const ctx = gsap.context((self) => {
      const q = self.selector!;
      const stage = q('.j-stage')[0] as HTMLElement;
      const contents = q('.j-content') as HTMLElement[];
      const bgs = q('.j-bg') as HTMLElement[];
      const ghosts = q('.j-ghost') as HTMLElement[];
      const nodes = q('.j-node') as HTMLElement[];
      const fill = q('.j-fill')[0] as HTMLElement;

      // Initial composition: first hero shown, the rest hidden. `pointerEvents`
      // is set explicitly (not left to autoAlpha's visibility side effect) —
      // opacity:0 alone doesn't stop an element from being clicked, and all
      // four `.j-content` wrappers stack at the same `absolute inset-0`, so
      // without this the topmost-in-DOM (last) slide's CTA silently eats every
      // click on the page until the visitor scrolls once.
      contents.forEach((c, i) =>
        gsap.set(c, { autoAlpha: i === 0 ? 1 : 0, pointerEvents: i === 0 ? 'auto' : 'none' }),
      );
      bgs.forEach((bg, i) => gsap.set(bg, { autoAlpha: i === 0 ? 1 : 0, filter: 'blur(0px)' }));
      ghosts.forEach((g, i) =>
        gsap.set(g, { autoAlpha: i === 0 ? 1 : 0, x: 0, scale: 1, filter: 'blur(0px)' }),
      );
      nodes.forEach((nd, i) =>
        gsap.set(nd, {
          scale: i === 0 ? 1.5 : 1,
          backgroundColor: i === 0 ? 'var(--color-ember)' : 'var(--color-line-strong)',
          boxShadow: i === 0 ? GLOW : GLOW_OFF,
        }),
      );
      gsap.set(fill, { scaleY: 0, transformOrigin: 'top' });

      // Slow continuous Ken-Burns on every background across the whole journey.
      bgs.forEach((bg) => {
        const img = bg.querySelector('img');
        if (img) gsap.fromTo(img, { scale: 1.08 }, { scale: 1.22, ease: 'none', duration: total });
      });

      // ── Mount intro: the first hero's copy staggers in once on load instead
      // of appearing instantly. Purely a `gsap.timeline()` — no ScrollTrigger —
      // so it plays immediately regardless of scroll position.
      //
      // NOTE: ghosts[0] is deliberately NOT touched here. It used to get its
      // own separate fade-in (`gsap.set` to 0 + a tween back to 1), but `tl`
      // below also renders ghosts[0] at its own construction (its k=0 tween
      // sits at the timeline's absolute start, so GSAP immediate-renders it).
      // That render used to pick up whatever this block had just set as the
      // ambient value — 0 — and lock it in as `tl`'s implicit "from", so
      // every later ScrollTrigger refresh (e.g. once the heavier videos
      // finish loading) re-asserted 0 and permanently lost the race against
      // this timeline's fade-in. `tl`'s ghost tween now takes an explicit
      // `fromTo` instead, so it owns ghosts[0]'s initial state outright.
      const firstTexts = contents[0]?.querySelectorAll('[data-jtext]');
      if (firstTexts?.length) gsap.set(firstTexts, { y: 28, autoAlpha: 0 });

      const intro = gsap.timeline({ delay: 0.15, defaults: { ease: 'power3.out' } });
      if (firstTexts?.length) {
        intro.to(firstTexts, { y: 0, autoAlpha: 1, stagger: 0.08, duration: 0.65 }, 0.1);
      }

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * (total - 1) * 1.15}`,
          pin: stage,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.round(self.progress * (total - 1));
            setActiveIndex(idx);
          },
        },
      });

      for (let k = 0; k < total - 1; k++) {
        // Hero copy crossfade + staggered rise of the incoming one. pointerEvents
        // flips alongside autoAlpha so the outgoing slide's CTA stops eating
        // clicks the moment it starts fading and the incoming one's CTA becomes
        // clickable as soon as it starts appearing.
        tl.to(contents[k], { autoAlpha: 0, pointerEvents: 'none', ease: 'power1.inOut', duration: 0.5 }, k + 0.05);
        tl.fromTo(
          contents[k + 1],
          { autoAlpha: 0, pointerEvents: 'none' },
          { autoAlpha: 1, pointerEvents: 'auto', ease: 'power1.inOut', duration: 0.55 },
          k + 0.35,
        );
        const texts = contents[k + 1].querySelectorAll('[data-jtext]');
        tl.fromTo(
          texts,
          { y: 34, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, stagger: 0.08, ease: 'power2.out', duration: 0.6 },
          k + 0.4,
        );

        // Background crossfade + blur.
        tl.to(bgs[k], { autoAlpha: 0, filter: 'blur(16px)', ease: 'power1.in', duration: 0.8 }, k).fromTo(
          bgs[k + 1],
          { autoAlpha: 0, filter: 'blur(16px)' },
          { autoAlpha: 1, filter: 'blur(0px)', ease: 'power1.out', duration: 0.9 },
          k,
        );

        // Ghost word morph. Explicit `fromTo` (not `to`) so this owns its own
        // starting state instead of inheriting whatever ambient value was on
        // the element when `tl` was built — see the note above `intro`.
        tl.fromTo(
          ghosts[k],
          { autoAlpha: 1, x: 0, scale: 1, filter: 'blur(0px)' },
          { autoAlpha: 0, x: -70, scale: 0.9, filter: 'blur(12px)', ease: 'power1.in', duration: 0.85 },
          k,
        ).fromTo(
          ghosts[k + 1],
          { autoAlpha: 0, x: 70, scale: 1.1, filter: 'blur(12px)' },
          { autoAlpha: 1, x: 0, scale: 1, filter: 'blur(0px)', ease: 'power1.out', duration: 0.95 },
          k,
        );

        // Timeline nodes: current settles to "completed", next becomes active.
        tl.to(nodes[k], { scale: 1, boxShadow: GLOW_OFF, ease: 'power1.inOut', duration: 0.5 }, k).to(
          nodes[k + 1],
          {
            scale: 1.5,
            backgroundColor: 'var(--color-ember)',
            boxShadow: GLOW,
            ease: 'power1.inOut',
            duration: 0.5,
          },
          k,
        );
      }

      // Progress rail fills across the whole journey.
      tl.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: total - 1 }, 0);
    }, rootRef);

    return () => ctx.revert();
  }, [reduce, total]);

  // ── Reduced-motion / no-JS: a plain, fully visible stack ──────────────────
  if (reduce) {
    return (
      <div>
        <div className="mx-auto max-w-7xl px-5 pt-24 md:px-8 md:pt-28">
          <p className="kicker">{t('experiences.eyebrow')} · Mendoza</p>
          <h1 className="mt-3 max-w-2xl text-[clamp(2rem,4vw,3.25rem)] leading-[1.03]">{t('experiences.title')}</h1>
          <p className="measure mt-3 text-ink-soft">{t('experiences.hero.lead')}</p>
        </div>
        <div className="mt-10 space-y-16">
          {experiences.map((exp) => {
            const CatIcon = CAT_ICON[exp.category];
            return (
              <section key={exp.i18nKey} className="relative isolate flex min-h-[70vh] items-end overflow-hidden">
                <div className="absolute inset-0 -z-20">
                  <picture>
                    <source srcSet={exp.image.replace(/\.jpg$/, '.webp')} type="image/webp" />
                    <img
                      src={exp.image}
                      alt={t(`experiences.${exp.i18nKey}.title`)}
                      className="size-full object-cover"
                    />
                  </picture>
                </div>
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-canvas via-canvas/65 to-canvas/25" />
                <div className="mx-auto w-full max-w-7xl px-5 pb-16 md:px-8">
                  <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-ember [text-shadow:0_1px_12px_oklch(0.186_0.01_52_/_0.8)]">
                    <CatIcon weight="fill" className="size-4" aria-hidden="true" />
                    {t(`experiences.categories.${exp.category}`)}
                  </p>
                  <h2 className="mt-3 max-w-2xl text-[clamp(2.25rem,5vw,4rem)] font-medium leading-[0.98] [text-shadow:0_2px_28px_oklch(0.186_0.01_52_/_0.65)]">
                    {t(`experiences.${exp.i18nKey}.title`)}
                  </h2>
                  <p className="measure mt-4 text-lg leading-relaxed text-ink-soft [text-shadow:0_1px_16px_oklch(0.186_0.01_52_/_0.7)]">
                    {t(`experiences.${exp.i18nKey}.summary`)}
                  </p>
                  <a
                    href={`#${experienceAnchorId(exp.i18nKey)}`}
                    onClick={(e) => scrollToExperience(exp.i18nKey, e)}
                    className="group mt-7 inline-flex items-center gap-2 rounded-full bg-ember px-6 py-3 text-sm font-semibold text-canvas"
                  >
                    {t('experiences.viewOne')}
                    <ArrowRight weight="bold" className="size-4" />
                  </a>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Animated journey ──────────────────────────────────────────────────────
  return (
    <div ref={rootRef}>
      <section className="j-stage relative h-[100dvh] overflow-hidden bg-canvas">
        {/* Backgrounds — the experience photo, full-bleed, with an ambient
            video loop layered on top where one exists (progressive
            enhancement: falls back to the still photo with zero code
            changes if the clip is missing). */}
        {experiences.map((exp, i) => (
          <div key={exp.i18nKey} className="j-bg absolute inset-0 z-0" style={{ opacity: i === 0 ? 1 : 0 }} aria-hidden="true">
            <AmbientVideo
              poster={exp.image}
              mp4={exp.video}
              mp4Mobile={exp.videoMobile}
              className="size-full"
              imgClassName="size-full object-cover"
              priority={i === 0}
              active={Math.abs(i - activeIndex) <= 1}
            />
          </div>
        ))}
        {/* Scrims for legibility — bottom-up + side wash keep the copy
            readable regardless of what's playing behind it. */}
        <div className="absolute inset-0 z-[5] bg-gradient-to-t from-canvas via-canvas/62 to-canvas/18" aria-hidden="true" />
        <div className="absolute inset-0 z-[5] bg-gradient-to-r from-canvas/85 via-canvas/15 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 top-0 z-[5] h-1/3 bg-gradient-to-b from-canvas/60 to-transparent" aria-hidden="true" />

        {/* Giant ghost words — huge and very subtle, centred so long words
            (e.g. "Alta Montaña") bleed off both edges evenly instead of
            clipping unevenly against one side. There's no header pinned
            above the copy anymore (it's `sr-only`), so centring no longer
            risks colliding with anything above the bottom-anchored copy. */}
        {experiences.map((exp, i) => (
          <div
            key={exp.i18nKey}
            className="j-ghost pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden px-4"
            style={{ opacity: i === 0 ? 1 : 0 }}
            aria-hidden="true"
          >
            <span
              className="whitespace-nowrap font-display font-semibold uppercase leading-none text-ink/[0.07]"
              style={{ fontSize: 'clamp(3.5rem,18vw,14rem)', letterSpacing: '-0.03em' }}
            >
              {ghostWord(exp, locale)}
            </span>
          </div>
        ))}

        {/* SEO/a11y h1 — kept in the DOM but visually hidden. A visible title
            block here sat on top of the first slide's own copy once the
            journey started opening the page directly, so the page's single
            required h1 is off-screen instead of competing for the frame. */}
        <h1 className="sr-only">{t('experiences.title')}</h1>

        {/* Hero copy per experience — crossfades in place (no card) */}
        {experiences.map((exp, i) => {
          const CatIcon = CAT_ICON[exp.category];
          return (
            <div
              key={exp.i18nKey}
              className="j-content absolute inset-0 z-20"
              style={{ opacity: i === 0 ? 1 : 0 }}
            >
              {/* Bottom-anchored at the SAME height as the timeline rail's
                  bottom node (rail: `top-1/2 -translate-y-1/2 h-[52vh]` →
                  its bottom edge sits at 24vh from the viewport bottom), so
                  the CTA row lines up with where the rail ends instead of
                  hanging lower than it. */}
              <div className="absolute inset-x-0 bottom-20 mx-auto w-full max-w-7xl px-5 md:bottom-[24vh] md:px-8 md:pl-20">
                <p data-jtext className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-ember [text-shadow:0_1px_12px_oklch(0.186_0.01_52_/_0.8)]">
                  <CatIcon weight="fill" className="size-4" aria-hidden="true" />
                  {t(`experiences.categories.${exp.category}`)}
                </p>
                <h2 data-jtext className="mt-4 max-w-2xl text-[clamp(2.5rem,6.5vw,5.25rem)] font-medium leading-[0.95] [text-shadow:0_2px_32px_oklch(0.186_0.01_52_/_0.65)]">
                  {t(`experiences.${exp.i18nKey}.title`)}
                </h2>
                <p data-jtext className="measure mt-5 text-lg leading-relaxed text-ink-soft [text-shadow:0_1px_18px_oklch(0.186_0.01_52_/_0.7)]">
                  {t(`experiences.${exp.i18nKey}.summary`)}
                </p>
                <div data-jtext className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href={`#${experienceAnchorId(exp.i18nKey)}`}
                    onClick={(e) => scrollToExperience(exp.i18nKey, e)}
                    className="group inline-flex items-center gap-2 rounded-full bg-ember px-7 py-3.5 text-sm font-semibold text-canvas transition-colors duration-300 hover:bg-ember-deep"
                  >
                    {t('experiences.viewOne')}
                    <ArrowRight weight="bold" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                  {exp.durationHours && (
                    <span className="rounded-full border border-line-strong px-4 py-3 text-xs text-ink-soft backdrop-blur-md">
                      {exp.durationHours[0]}–{exp.durationHours[1]} {t('experiences.hours')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Vertical timeline rail */}
        <div className="absolute left-5 top-1/2 z-30 hidden h-[52vh] -translate-y-1/2 md:left-8 md:block">
          <div className="absolute left-[5px] top-0 h-full w-px -translate-x-1/2 bg-line" aria-hidden="true" />
          <div className="j-fill absolute left-[5px] top-0 h-full w-px -translate-x-1/2 bg-ember" aria-hidden="true" />
          <ul className="relative flex h-full flex-col justify-between">
            {experiences.map((exp) => (
              <li key={exp.i18nKey} className="flex items-center gap-3">
                <span className="j-node size-2.5 shrink-0 rounded-full" aria-hidden="true" />
                <span className="text-[0.7rem] font-medium uppercase tracking-wide text-ink-muted">
                  {ghostWord(exp, locale)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

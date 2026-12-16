import { useRef, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/motion/gsap';
import { useReducedMotion } from '@/motion/useReducedMotion';
import {
  ArrowRight,
  Star,
  CheckCircle,
  Asterisk,
  Compass,
  Binoculars,
  PaperPlaneTilt,
  Mountains,
  MapPin,
} from '@phosphor-icons/react';
import { Seo } from '@/components/Seo';
import { WhatsAppCta } from '@/components/WhatsApp';
import { ExperienceRow } from '@/components/ExperienceRow';
import { AmbientVideo } from '@/components/AmbientVideo';
import { CountUp } from '@/components/CountUp';
import { Reviews, GoogleG } from '@/components/Reviews';
import { FleetArt, SedanArt, VanArt } from '@/components/Vehicles';
import { HeroScene } from '@/components/HeroScene';
import { getLenis } from '@/lib/lenis';
import { useLocale } from '@/hooks/useLocale';
import { EXPERIENCES } from '@/data/experiences';
import { pathFor } from '@/data/paths';
import { SITE } from '@/data/site';
import { faqSchema, organizationSchema, websiteSchema } from '@/lib/schema';
import { cn } from '@/lib/utils';

// Trimmed from 6 to the 4 highest-leverage pillars: wineries and transfers are
// what every competitor already sells (see PRODUCT.md anti-references), so
// they don't carry the "whole trip" argument. Stay, restaurants, events and
// itinerary are what a wine-tour operator can't offer — the actual proof of
// the differentiator, and a cleaner 2x2 grid on the page's strongest upsell.
const CONCIERGE_PILLARS = ['stay', 'restaurants', 'events', 'itinerary'] as const;

const POSITIONING_POINTS = ['curation', 'private', 'bilingual', 'whole'] as const;

// Cycled across the regions marquee so the strip isn't the same glyph on repeat.
const MARQUEE_MARKS = [Asterisk, Mountains, Asterisk, Compass];

// Home-only override for the featured "a medida" row — deliberately not set
// on the shared experiences.ts record, which /experiencias also reads.
const HOME_VIDEO_OVERRIDE: Record<string, string> = { bespoke: '/video/halfDayWine_mobile.mp4' };

// The sticky header (~72-88px depending on scroll state) plus a little air,
// so the grid's own heading doesn't land flush under it.
const EXPERIENCES_ANCHOR_OFFSET = -96;

/**
 * Hero's "Ver experiencias" scrolls to the featured grid further down this
 * same page instead of navigating away. Routed through Lenis's own
 * `scrollTo` when available — mixing native `scrollIntoView` with Lenis's
 * rAF-driven scroll position causes jank/snap-back (see ExperienceJourney's
 * identical pattern) — falling back to native smooth scroll when Lenis is
 * off (reduced motion) or hasn't mounted yet.
 */
function scrollToExperiences(e: MouseEvent) {
  e.preventDefault();
  const el = document.getElementById('experiencias');
  if (!el) return;
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(el, { offset: EXPERIENCES_ANCHOR_OFFSET, duration: 1.2 });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY + EXPERIENCES_ANCHOR_OFFSET;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

// Place names — identical across locales, so they live here rather than in i18n.
const REGIONS = [
  'Luján de Cuyo',
  'Valle de Uco',
  'Maipú',
  'Tupungato',
  'Uspallata',
  'Aconcagua',
  'Potrerillos',
  'Los Andes',
];

export function Component() {
  const { t } = useTranslation();
  const locale = useLocale();
  const featured = EXPERIENCES.filter((e) => e.featured);
  const faqItems = t('faq.items', { returnObjects: true }) as { q: string; a: string }[];
  const reduce = useReducedMotion();

  // Positioning rail: an ember line that draws itself as the section arrives.
  // Storytelling motion — it literally traces the route we design for you, the
  // difference between a transfer (A to B) and a planned trip (why this order).
  const posRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  // Positioning photo panel: a slower, wider scroll range than the rail so the
  // image keeps drifting through the whole section instead of settling early.
  // `posImgRef` is the scroll-trigger target (the visible card); `posImgInnerRef`
  // is the oversized layer that actually translates within it.
  const posImgRef = useRef<HTMLDivElement>(null);
  const posImgInnerRef = useRef<HTMLDivElement>(null);

  // Concierge: the background footage drifts against the copy for a layered,
  // filmic parallax on the page's strongest conversion moment. Same
  // trigger/inner split as the positioning photo above.
  const conRef = useRef<HTMLElement>(null);
  const conInnerRef = useRef<HTMLDivElement>(null);

  // All three scroll-scrubbed parallax layers on this page, driven by GSAP
  // ScrollTrigger (already the site's global scroll-animation runtime via
  // Lenis, see SmoothScroll) instead of a second, independent framer-motion
  // scroll-tracking system running alongside it.
  useGSAP(
    () => {
      if (reduce) return;

      if (railRef.current) {
        gsap.fromTo(
          railRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: posRef.current, start: 'top 75%', end: 'center 55%', scrub: true },
          },
        );
      }

      if (posImgInnerRef.current) {
        gsap.fromTo(
          posImgInnerRef.current,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: { trigger: posImgRef.current, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      }

      if (conInnerRef.current) {
        gsap.fromTo(
          conInnerRef.current,
          { yPercent: -9 },
          {
            yPercent: 9,
            ease: 'none',
            scrollTrigger: { trigger: conRef.current, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      }
    },
    { dependencies: [reduce] },
  );

  return (
    <>
      <Seo
        locale={locale}
        routeKey="home"
        title={t('meta.home.title')}
        description={t('meta.home.description')}
        schema={[organizationSchema(locale), websiteSchema(), faqSchema(faqItems)]}
      />

      {/* Cinematic film grain over the whole page — fixed, pointer-events-none,
          so it never costs a scroll repaint. */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* ───────── Hero — single responsive canvas (HeroScene) ─────────
          Five-second test: who (Caro Travel, Mendoza), what makes us different
          (the whole trip, not a transfer), how to book (WhatsApp), why trust us
          (+100 reviews at 5.0). See HeroScene's own doc for why this is an
          aspect-ratio-locked box driven purely by width, not a 100svh
          section — every earlier pass at this hero broke because the text's
          position (as a % of viewport height) drifted relative to the two
          composited photos every time the window's HEIGHT changed, even
          though the composition itself hadn't. */}
      <HeroScene
        background="/img/vitap1.webp"
        foreground="/img/vitap2.webp"
        backgroundMobile="/img/hero_fondo_mobile.webp"
        foregroundMobile="/img/hero_frente_mobile.webp"
        eyebrow={t('hero.eyebrow')}
        heading={t('hero.title')}
        headingSub={t('hero.titleLine2')}
        description={t('hero.subtitle')}
        cta={
          <>
            <WhatsAppCta size="lg" className="bg-white text-ember hover:bg-white/90 max-md:h-11 max-md:px-6">
              {t('hero.ctaPrimary')}
            </WhatsAppCta>
            {/* Demoted from an outline button to a plain text link: the hero
                had three competing conversion paths (ticker CTA, this, and
                WhatsApp) before any scroll. A single button-weight CTA keeps
                WhatsApp as the one unambiguous primary action. */}
            <a
              href="#experiencias"
              onClick={scrollToExperiences}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-ember"
            >
              {t('hero.ctaSecondary')}
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </>
        }
      />

      {/* ───────── Trust strip — reviews + service promise ─────────
          Pulled out of the hero's CTA row: the review line and the WhatsApp
          button were competing for the same row, which kept the primary CTA
          from ever reading as centered. Its own quiet two-column band lets
          the proof sit next to a bigger claim instead of trailing off a
          button. */}
      <section className="border-b border-line py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 md:grid-cols-2 md:gap-16 md:px-8">
          <div className="flex flex-col justify-center gap-3" data-reveal>
            <div className="flex items-center gap-3">
              <span className="flex" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} weight="fill" className="size-4 text-ember" />
                ))}
              </span>
              {/* Same chip as the "Ver en Google"/reviews.cta button in
                  Reviews — reused here so the two Google Maps touchpoints on
                  the page read as one consistent affordance. */}
              <a
                href={SITE.reviews.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-fit items-center gap-2 rounded-full border border-line bg-surface py-2 pl-3.5 pr-4 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-2"
              >
                <GoogleG className="size-4 shrink-0" />
                Caro Travel
                <MapPin
                  weight="fill"
                  className="size-3.5 shrink-0 text-ember transition-transform duration-300 group-hover:scale-110"
                />
              </a>
            </div>
            <p className="text-lg font-semibold text-ink">{t('hero.trustLine')}</p>
            <p className="text-ink-muted">{t('hero.reassurance')}</p>
          </div>
          <div className="flex flex-col justify-center gap-5" data-reveal>
            <p className="font-display text-[clamp(1.5rem,3vw,2.5rem)] leading-[1.15] text-ink">
              “{t('hero.trustHeadline')}”
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              <span className="font-medium text-ink">Camila Rivas</span>
              <span className="text-ink-muted" aria-hidden="true">
                ·
              </span>
              <a
                href={SITE.reviews.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-ember transition-colors hover:text-ember-deep"
              >
                {t('hero.trustQuoteLink')}
                <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── The difference — narrative rail ─────────
          The single claim that separates Caro Travel from every competitor
          benchmarked. The four pillars sit on a route line that draws itself. */}
      <section ref={posRef} className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-16">
          <div>
            <div className="max-w-3xl" data-reveal>
              {/* The line PRODUCT.md names as the one visitors remember at ten
                  seconds — bolder means this headline outranks every other H2
                  on the page, not that every H2 gets louder. The setup clause
                  stays small and muted; the claim pushes to the design
                  system's own display ceiling (DESIGN.md clamp(2.5rem,6vw,4.5rem))
                  so the contrast between "what everyone else does" and "what
                  we do" is legible at a glance, not just in the copy. */}
              <h2 className="leading-[1.02]">
                <span className="block text-[clamp(1.25rem,2.6vw,1.75rem)] font-normal text-ink-muted">
                  {t('positioning.titleLead')}
                </span>
                <span className="block text-[clamp(2.5rem,6vw,4.5rem)] font-semibold text-ink">
                  {t('positioning.titleClaim')}
                </span>
              </h2>
              <p className="measure mt-8 text-lg leading-relaxed text-ink-muted">
                {t('positioning.body')}
              </p>
            </div>

            <div className="relative mt-16 md:mt-20">
              {/* A single left-edge rail that draws itself top to bottom — reads
                  as the route line regardless of column count, so it still works
                  now that the pillars sit in a narrower stack beside the photo. */}
              <div className="absolute bottom-0 left-[6px] top-0 w-px bg-line" aria-hidden="true" />
              <div
                ref={railRef}
                className="absolute bottom-0 left-[6px] top-0 w-px origin-top bg-ember"
                aria-hidden="true"
              />

              <dl className="grid gap-y-11" data-reveal-stagger>
                {POSITIONING_POINTS.map((key) => (
                  <div key={key} className="relative pl-9">
                    <span
                      className="absolute left-0 top-0 size-3.5 rounded-full border-2 border-ember bg-canvas"
                      aria-hidden="true"
                    />
                    <dt className="font-display text-xl">{t(`positioning.points.${key}.title`)}</dt>
                    <dd className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                      {t(`positioning.points.${key}.body`)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Video companion — the one claim this whole section makes ("we design
              the route") gets a real place, not just a line of copy. The panel
              is portrait-shaped at every breakpoint, so it takes highMountain's
              *vertical* clip directly as `mp4` rather than `mp4Mobile` (that prop
              swaps on a narrow *viewport*, not a portrait *frame* — this frame
              stays portrait even on a wide desktop screen). */}
          <div className="relative" data-reveal>
            <div className="ember-glow absolute -inset-10 -z-10" aria-hidden="true" />
            <div
              ref={posImgRef}
              className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] border border-line lg:aspect-[3/4]"
            >
              <div ref={posImgInnerRef} className="absolute inset-x-0 -top-[10%] h-[120%]">
                {/* highMountain_mobile.mp4 was drone footage — fast, sweeping pans
                    that read as jittery once cropped into a static card instead of
                    a full-bleed hero. fullDayWine_mobile.mp4 is a steadier,
                    slower shot and fits a small framed panel much better. */}
                <AmbientVideo
                  poster="/img/full-day-wine.jpg"
                  mp4="/video/fullDayWine_mobile.mp4"
                  alt={t('experiences.fullDayWine.alt')}
                  kenburns
                  className="size-full"
                />
              </div>
              <div
                className="absolute inset-0 bg-gradient-to-t from-canvas/60 via-transparent to-transparent"
                aria-hidden="true"
              />
            </div>
            <div className="mt-4 flex items-center gap-2.5 text-xs uppercase tracking-[0.14em] text-ink-muted">
              <span className="kicker-line" aria-hidden="true" />
              Bodegas, Mendoza
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Regions marquee — the one kinetic strip ─────────
          Reads as the breadth of territory we cover, from city vineyards to the
          high Andes. Pauses on hover, stops entirely under reduced motion. */}
      <section className="border-y border-line py-7 md:py-9" aria-label="Mendoza">
        <div className="marquee-group marquee-mask flex overflow-hidden">
          <div className="marquee-track flex shrink-0 items-center gap-9 pr-9">
            {[...REGIONS, ...REGIONS].map((region, i) => {
              // A travel icon breaks up the rhythm every 4th mark instead of the
              // same asterisk on repeat — small variety on the one strip that
              // otherwise never changes.
              const Mark = MARQUEE_MARKS[i % MARQUEE_MARKS.length];
              return (
                <span key={i} className="flex shrink-0 items-center gap-9">
                  <span className="font-display text-2xl text-ink-soft md:text-4xl">{region}</span>
                  <Mark weight="bold" className="size-4 text-ember md:size-5" aria-hidden="true" />
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────── Experiences — directory list (vita-travel "Featured
          Retreats" layout: plain rows split by hairlines, not image cards)
          ───────── */}
      <section id="experiencias" className="scroll-mt-24 bg-surface py-24 md:scroll-mt-28 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          {/* Header mirrors the 2-col rhythm of the list below it: title on
              the left, its supporting copy in the column beside it instead
              of stacked underneath — same lg:grid-cols-2 split. */}
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-16" data-reveal>
            <div>
              <p className="kicker">{t('experiences.eyebrow')}</p>
              <h2 className="mt-4 text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.05]">
                {t('experiences.title')}
              </h2>
            </div>
            <div className="flex flex-col items-start gap-6 lg:justify-end lg:pb-1">
              <p className="measure text-ink-muted">{t('experiences.subtitle')}</p>
              <Link
                to={pathFor('concierge', locale)}
                className="group inline-flex items-center gap-2 text-sm text-ink transition-colors hover:text-ember"
              >
                {t('experiences.viewAll')}
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* Two columns at lg+, one below. Grid auto-placement fills row by
              row, so a border-b on every row but the last lines up across
              both columns for free; lg:border-l on odd items draws the one
              vertical divider between columns. A lone last item (odd count)
              spans both columns instead of sitting half-empty beside a gap. */}
          <div className="mt-6 border-t border-line lg:grid lg:grid-cols-2" data-reveal-stagger>
            {featured.map((exp, i) => {
              const rows = Math.ceil(featured.length / 2);
              const isLastRow = i >= (rows - 1) * 2;
              const spansFull = featured.length % 2 === 1 && i === featured.length - 1;
              const homeVideo = HOME_VIDEO_OVERRIDE[exp.i18nKey];
              const rowExp = homeVideo ? { ...exp, video: homeVideo, videoMobile: undefined } : exp;
              return (
                <div
                  key={exp.i18nKey}
                  className={cn(
                    'border-b border-line lg:px-8',
                    isLastRow && 'lg:border-b-0',
                    spansFull
                      ? 'lg:col-span-2 lg:pl-0'
                      : i % 2 === 1
                        ? 'lg:border-l lg:border-line'
                        : 'lg:pl-0',
                  )}
                >
                  <ExperienceRow exp={rowExp} locale={locale} wide={spansFull} />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────── Viaje a medida — media-backed split, strongest upsell ─────────
          The move from "book a tour" to "hand us the whole trip". Footage drifts
          behind a heavy canvas scrim; the six pillars read as a checklist. */}
      <section ref={conRef} className="relative isolate py-24 md:py-32">
        {/* The overscanned parallax layer is clipped by ITS OWN wrapper, not by
            overflow-hidden on the section. An overflow-hidden ancestor becomes a
            scroll container and freezes descendant `animation-timeline: view()`
            reveals at their initial (blurred) keyframe — which is exactly what
            was smearing the copy here. Keeping the clip on a background-only
            wrapper leaves the text's timeline anchored to the viewport. */}
        <div className="absolute inset-0 -z-20 overflow-hidden" aria-hidden="true">
          <div ref={conInnerRef} className="absolute inset-x-0 -top-[12%] h-[124%]">
            <AmbientVideo
              poster="/img/bespoke.jpg"
              mp4="/video/bespoke.mp4"
              className="size-full"
            />
          </div>
        </div>
        {/* Flat 60% dark tint on the background only — the text itself gets no
            background of its own, per request. Bumped from 50% because the
            title was blending into brighter frames of the footage. */}
        <div className="absolute inset-0 -z-10 bg-canvas/60" aria-hidden="true" />
        <div className="mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-2 lg:gap-20 lg:items-center">
          <div data-reveal>
            <h2 className="text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.04]">
              {t('concierge.title')}
            </h2>
            <p className="measure mt-6 text-lg leading-relaxed text-ink-soft">
              {t('concierge.subtitle')}
            </p>
            <p className="measure mt-4 leading-relaxed text-ink-muted">{t('concierge.body')}</p>
            <div className="mt-10">
              <WhatsAppCta size="lg" messageKey="concierge">
                {t('concierge.cta')}
              </WhatsAppCta>
            </div>
          </div>

          {/* Two columns from the smallest phone up, not just sm+: six pillars
              stacked in one column made this section very tall on mobile,
              which (combined with object-cover on a landscape clip) crushed
              the background video down to an almost-unrecognizable vertical
              sliver behind the 50% dark tint — reading as "no video" even
              though it was technically rendering. Keeping the section shorter
              keeps the crop sane. */}
          <dl className="grid grid-cols-2 gap-x-5 gap-y-7 sm:gap-x-8" data-reveal-stagger>
            {CONCIERGE_PILLARS.map((key) => (
              <div key={key} className="flex gap-3">
                <CheckCircle
                  weight="fill"
                  className="mt-0.5 size-5 shrink-0 text-ember"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-display text-lg">{t(`concierge.pillars.${key}.title`)}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-ink-muted">
                    {t(`concierge.pillars.${key}.body`)}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────── Fleet — always a private vehicle ─────────
          Reuses the "siempre privado" pillar copy; the vehicle illustrations
          make "sedan for a couple, van for up to 11, fleet beyond that" concrete. */}
      <section className="relative isolate px-5 py-24 md:py-28">
        {/* Faint watermark — a compass reads as "we plan the route", echoing the
            positioning rail above without repeating the same motif literally.
            Clipped by its OWN sibling wrapper, not the section: an overflow-hidden
            ancestor of the `data-reveal*` block below would freeze its
            scroll-driven entrance at the initial (blurred) keyframe, and without
            any clipping at all the icon pokes past the viewport edge and adds
            horizontal scroll. A sibling wrapper avoids both. */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <Compass
            weight="thin"
            className="absolute -left-16 top-1/2 size-[26rem] -translate-y-1/2 text-ember/[0.05]"
          />
        </div>
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 md:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16" data-reveal>
          <div>
            <h2 className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.05]">
              {t('positioning.points.private.title')}
            </h2>
            <p className="measure mt-5 text-lg leading-relaxed text-ink-muted">
              {t('positioning.points.private.body')}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6" data-reveal-stagger>
            {[
              { Art: SedanArt, label: 'Sedán', sub: `${t('experiences.guestsLabel')} 4 ${t('experiences.guestsUnit')}` },
              { Art: VanArt, label: 'Van', sub: `${t('experiences.guestsLabel')} 11 ${t('experiences.guestsUnit')}` },
              { Art: FleetArt, label: t('experiences.fleetLabel'), sub: t('experiences.fleetSub'), wide: true },
            ].map(({ Art, label, sub, wide }) => (
              <div
                key={label}
                className={cn(
                  'lift flex flex-col items-center justify-center gap-4 rounded-[var(--radius-card)] border border-line bg-surface px-4 py-10',
                  wide && 'col-span-2',
                )}
              >
                <Art className={cn('w-full text-ember', wide ? 'max-w-[36rem]' : 'max-w-[15rem]')} />
                <div className="text-center">
                  <p className="font-display text-lg text-ink">{label}</p>
                  <p className="text-sm text-ink-muted">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Numbers — the proof, counted up ─────────
          +100 reviews at a flat 5.0 with none below is the brand's hardest asset.
          Full ember background — the one other full-bleed brand moment besides
          the closing CTA, so the accent gets a real "section" and the page
          isn't the same near-black canvas top to bottom. */}
      <section className="bg-ember py-24 text-canvas md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center lg:gap-20">
            <div data-reveal>
              <div className="flex items-end gap-4">
                <span className="font-display text-[clamp(4.5rem,14vw,9rem)] leading-none text-canvas">
                  <CountUp value={SITE.reviews.rating} decimals={1} />
                </span>
                <span className="mb-3 flex gap-1" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} weight="fill" className="size-6 text-canvas" />
                  ))}
                </span>
              </div>
              <h2 className="mt-4 text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.06] text-canvas">
                {t('trust.title')}
              </h2>
              <p className="mt-4 text-canvas/75">{t('trust.subtitle')}</p>
            </div>

            <dl
              className="grid grid-cols-2 gap-x-10 gap-y-12 sm:grid-cols-3 lg:grid-cols-1 lg:gap-y-0 lg:divide-y lg:divide-canvas/25"
              data-reveal-stagger
            >
              {[
                { node: <CountUp value={SITE.reviews.count} prefix="+" />, k: 'reviews' },
                { node: '100%', k: 'private' },
                { node: <CountUp value={3} />, k: 'languages' },
              ].map((stat) => (
                <div key={stat.k} className="lg:flex lg:items-baseline lg:justify-between lg:py-7">
                  <dd className="font-display text-5xl text-canvas md:text-6xl">{stat.node}</dd>
                  <dt className="mt-2 text-sm uppercase tracking-[0.12em] text-canvas/70 lg:mt-0">
                    {t(`trust.stats.${stat.k}`)}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ───────── Reviews — Google Maps style ───────── */}
      <Reviews />

      {/* ───────── FAQ ─────────
          Mirrored into FAQPage schema above so these can win rich results for
          the long-tail questions the benchmarked competitors mostly ignore. */}
      {/* Same sibling-wrapper clipping as the Fleet section's compass — see the
          note there. */}
      <section className="relative isolate border-t border-line py-24 md:py-32">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <Binoculars
            weight="thin"
            className="absolute -right-14 -top-10 size-72 rotate-12 text-ember/[0.05]"
          />
        </div>
        <div
          className="relative z-10 mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]"
          data-reveal
        >
          <div>
            <h2 className="text-[clamp(2rem,3.5vw,3rem)] leading-[1.05] lg:sticky lg:top-28">
              {t('faq.title')}
            </h2>
          </div>

          <div className="divide-y divide-line border-y border-line" data-reveal-stagger>
            {faqItems.map((item) => (
              <details
                key={item.q}
                className="group py-5 transition-colors duration-300 hover:bg-surface/40"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 px-1 font-display text-lg marker:hidden">
                  {item.q}
                  <span
                    className="mt-2 shrink-0 text-ember transition-transform duration-300 group-open:rotate-45"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="measure mt-3 px-1 text-sm leading-relaxed text-ink-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Closing CTA — the one bright-ember moment ───────── */}
      {/* No overflow-hidden here either (see Fleet/FAQ note): the icon is kept
          fully inside the section bounds instead, since this section's ember
          background — unlike the others — would show a visible clip line
          against the canvas section it bleeds into. */}
      <section className="relative isolate bg-ember py-20 text-canvas md:py-24">
        <PaperPlaneTilt
          weight="fill"
          className="float-drift pointer-events-none absolute right-6 top-8 -z-10 size-24 text-canvas/10 md:right-10 md:size-32"
          aria-hidden="true"
        />
        <div
          className="relative z-10 mx-auto flex max-w-7xl flex-col items-start gap-8 px-5 md:flex-row md:items-center md:justify-between md:px-8"
          data-reveal
        >
          <div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.08] text-canvas">
              {t('contact.title')}
            </h2>
            <p className="mt-3 text-canvas/75">{t('contact.subtitle')}</p>
          </div>
          <WhatsAppCta
            size="lg"
            variant="outline"
            className="shrink-0 border-canvas/35 text-canvas hover:bg-canvas hover:text-ember"
          >
            {t('contact.whatsappCta')}
          </WhatsAppCta>
        </div>
      </section>
    </>
  );
}

Component.displayName = 'Home';

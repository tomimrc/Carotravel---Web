import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Wine, House, ForkKnife, Ticket, MapTrifold, Van, type Icon } from '@phosphor-icons/react';
import { Seo } from '@/components/Seo';
import { WhatsAppCta } from '@/components/WhatsApp';
import { ExperienceJourney } from '@/components/ExperienceJourney';
import { ExperienceGrid } from '@/components/ExperienceGrid';
import { useLocale } from '@/hooks/useLocale';
import { SITE } from '@/data/site';
import { EXPERIENCES } from '@/data/experiences';
import { breadcrumbSchema, organizationSchema } from '@/lib/schema';
import { getLenis } from '@/lib/lenis';

// Matches ANCHOR_OFFSET in ExperienceJourney — keeps the target card clear
// of the sticky header regardless of which component triggers the scroll.
const ANCHOR_OFFSET = -96;

// Curated set shown in the journey showcase. Half-day and Las Leñas are kept
// in the catalogue grid below but left out of this cinematic hero so it stays
// to the four strongest. (Moved here from the retired /experiencias page.)
const JOURNEY_HIDDEN = new Set(['halfDayWine', 'lasLenas']);

const TRUST_STATS = [
  { node: SITE.reviews.rating.toFixed(1), k: 'rating' },
  { node: String(SITE.reviews.count), k: 'reviews' },
  { node: '100%', k: 'private' },
  { node: '3', k: 'languages' },
] as const;

const PILLARS: { key: string; icon: Icon }[] = [
  { key: 'wineries', icon: Wine },
  { key: 'stay', icon: House },
  { key: 'restaurants', icon: ForkKnife },
  { key: 'events', icon: Ticket },
  { key: 'itinerary', icon: MapTrifold },
  { key: 'transfers', icon: Van },
];

const STEPS = ['tellUs', 'wePlan', 'youArrive'] as const;

/**
 * Mosaic order matters: the first two keys are the tall "anchor" tiles
 * (3 cols × 2 rows each, filling the top band edge-to-edge); the remaining
 * three are the shorter tiles that auto-place along the bottom band
 * (2 cols × 1 row each). Grid auto-placement does the rest — see the
 * className below.
 */
const PARTNERS = [
  { key: 'jeanBousquet', image: '/img/partner-jean-bousquet.jpg', tall: true },
  { key: 'penedoBorges', image: '/img/partner-penedo-borges.jpg', tall: true },
  { key: 'lamadrid', image: '/img/partner-lamadrid.jpg', tall: false },
  { key: 'altavista', image: '/img/partner-altavista.jpg', tall: false },
  { key: 'olibo', image: '/img/partner-olibo.jpg', tall: false },
] as const;

export function Component() {
  const { t } = useTranslation();
  const locale = useLocale();
  const location = useLocation();
  const journeyExperiences = EXPERIENCES.filter((e) => !JOURNEY_HIDDEN.has(e.i18nKey));

  // Cross-page links into the catalogue (e.g. Home's featured experiences)
  // land here with a `#exp-...` hash — jump to that card once it's in the
  // DOM. Retries briefly since the grid, Lenis, or both may not be ready
  // the instant this effect first runs (fresh hard navigation especially).
  useEffect(() => {
    const hash = location.hash;
    if (!hash) return;
    const id = hash.slice(1);
    let cancelled = false;
    let attempts = 0;
    const tryScroll = () => {
      if (cancelled) return;
      const el = document.getElementById(id);
      if (!el) {
        if (attempts++ < 20) window.setTimeout(tryScroll, 100);
        return;
      }
      const lenis = getLenis();
      if (lenis) {
        lenis.scrollTo(el, { offset: ANCHOR_OFFSET, duration: 1.2 });
      } else {
        const top = el.getBoundingClientRect().top + window.scrollY + ANCHOR_OFFSET;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    };
    const timer = window.setTimeout(tryScroll, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [location.hash]);

  return (
    <>
      <Seo
        locale={locale}
        routeKey="concierge"
        title={t('meta.concierge.title')}
        description={t('meta.concierge.description')}
        schema={[
          organizationSchema(locale),
          breadcrumbSchema(
            [
              { name: 'Caro Travel', key: 'home' },
              { name: t('nav.concierge'), key: 'concierge' },
            ],
            locale,
          ),
        ]}
      />

      {/* Cinematic film grain over the whole page — fixed, pointer-events-none,
          so it never costs a scroll repaint. Moved here from /experiencias. */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* ───────── Hero — cinematic scroll-driven journey (GSAP + Lenis),
          moved in from the retired /experiencias page. Opens the page
          directly and carries the page h1 itself; its "Ver experiencia"
          CTAs scroll-link into the catalogue grid right below. ───────── */}
      <ExperienceJourney experiences={journeyExperiences} locale={locale} />
      <ExperienceGrid experiences={EXPERIENCES} />

      {/* ───────── Concierge intro — the copy that used to live in the old
          parallax hero, now a static section right after the catalogue. ───────── */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="border-t border-line pt-12" data-reveal>
          <p className="kicker">{t('concierge.eyebrow')}</p>
          <h2 className="mt-3 max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.03]">
            {t('concierge.title')}
          </h2>
          <p className="measure mt-5 text-lg leading-relaxed text-ink-soft">{t('concierge.subtitle')}</p>
          <p className="measure mt-4 leading-relaxed text-ink-muted">{t('concierge.body')}</p>
          <p className="measure mt-4 leading-relaxed text-ink-muted">{t('concierge.body2')}</p>
          <div className="mt-9">
            <WhatsAppCta size="lg" messageKey="concierge">
              {t('concierge.cta')}
            </WhatsAppCta>
          </div>
        </div>
      </section>

      {/* ───────── Verified trust figures — merged in from the former
          Nosotros page. Static (no count-up) by design here: this page
          already leads with its own motion in the hero and steps below. */}
      <section className="bg-surface py-20 md:py-24">
        <dl
          className="mx-auto grid max-w-4xl grid-cols-2 gap-y-12 px-5 md:grid-cols-4 md:px-8"
          data-reveal-stagger
        >
          {TRUST_STATS.map((stat) => (
            <div key={stat.k} className="text-center">
              <dd className="font-display text-5xl text-ember md:text-6xl">{stat.node}</dd>
              <dt className="mt-2 text-xs uppercase tracking-[0.14em] text-ink-muted">
                {t(`trust.stats.${stat.k}`)}
              </dt>
            </div>
          ))}
        </dl>
      </section>

      {/* ───────── How it works — three-step timeline ─────────
          A real connecting rail (horizontal on sm+, vertical on mobile) behind
          numbered dot markers, not just numbers floating above a top border.
          The "escuchamos / diseñamos / acompañamos" line (formerly the Nosotros
          page's tagline) leads it in as a kicker — same three beats, framed as
          the process below. */}
      <section className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="kicker" data-reveal>
            {t('about.approach.steps.listen.title')} · {t('about.approach.steps.design.title')} ·{' '}
            {t('about.approach.steps.accompany.title')}
          </p>
          <h2 className="mt-3 max-w-2xl text-[clamp(2rem,4vw,3.25rem)] leading-[1.05]" data-reveal>
            {t('concierge.stepsTitle')}
          </h2>

          <div className="relative mt-14" data-steps-timeline>
            <div
              className="pointer-events-none absolute inset-x-0 top-5 hidden h-px bg-line sm:block"
              aria-hidden="true"
            />
            <div
              data-rail-fill
              className="pointer-events-none absolute inset-x-0 top-5 hidden h-px bg-ember sm:block"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-5 left-5 top-5 w-px bg-line sm:hidden"
              aria-hidden="true"
            />
            <div
              data-rail-fill="y"
              className="pointer-events-none absolute bottom-5 left-5 top-5 w-px bg-ember sm:hidden"
              aria-hidden="true"
            />
            <ol className="relative grid grid-cols-1 gap-y-10 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-0">
              {STEPS.map((key, i) => (
                <li key={key} data-step-fade={i > 0 ? i : undefined} className="relative flex gap-4 sm:block">
                  <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-line-strong bg-canvas font-display text-sm text-ember">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="sm:mt-5">
                    <h3 className="font-display text-xl">{t(`concierge.steps.${key}.title`)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {t(`concierge.steps.${key}.body`)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ───────── Pillars — icon grid with staggered reveal ───────── */}
      <section className="bg-surface py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <h2 className="max-w-2xl text-[clamp(2rem,4vw,3.25rem)] leading-[1.05]" data-reveal>
            {t('concierge.pillarsTitle')}
          </h2>

          <dl className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" data-reveal-stagger>
            {PILLARS.map(({ key, icon: PillarIcon }) => (
              <div key={key} className="border-t border-line pt-6">
                <PillarIcon weight="light" className="size-8 text-ember" aria-hidden="true" />
                <dt className="mt-4 font-display text-xl">{t(`concierge.pillars.${key}.title`)}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {t(`concierge.pillars.${key}.body`)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────── Partners — image mosaic, who we actually work with ─────────
          No logos (unauthorized third-party marks). Two tall anchor tiles
          (Jean Bousquet, Penedo Borges) fill the top band edge-to-edge at
          3 cols × 2 rows each; the remaining three auto-place along the
          bottom band at 2 cols × 1 row. All photography is evocative stock
          of the region, not literal photos of these venues — see
          docs/photo-credits.json for sourcing notes. */}
      <section className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <h2 className="max-w-2xl text-[clamp(2rem,4vw,3.25rem)] leading-[1.05]" data-reveal>
            {t('concierge.partnersTitle')}
          </h2>
          <p className="measure mt-5 leading-relaxed text-ink-soft" data-reveal>
            {t('concierge.partnersIntro')}
          </p>

          <ul
            className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-6 sm:[grid-auto-rows:minmax(15rem,26vw)]"
            data-reveal-stagger
          >
            {PARTNERS.map(({ key, image, tall }) => {
              const name = t(`concierge.partners.${key}.name`);
              const type = t(`concierge.partners.${key}.type`);
              const location = t(`concierge.partners.${key}.location`);
              return (
                <li
                  key={key}
                  className={`group relative aspect-4/5 overflow-hidden rounded-[var(--radius-card)] bg-surface-2 sm:aspect-auto sm:h-full ${
                    tall ? 'sm:col-span-3 sm:row-span-2' : 'sm:col-span-2'
                  }`}
                >
                  <picture>
                    <source srcSet={image.replace(/\.jpg$/, '.webp')} type="image/webp" />
                    <img
                      src={image}
                      alt={`${name} — ${type}, ${location}`}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                    />
                  </picture>
                  <div
                    className={`absolute inset-0 bg-gradient-to-t from-canvas from-[0%] to-transparent ${
                      tall ? 'to-[50%]' : 'to-[70%]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                    <p className={tall ? 'font-display text-2xl' : 'font-display text-xl'}>{name}</p>
                    <p className="mt-1 text-xs text-secondary">
                      {type} · {location}
                    </p>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
                      {t(`concierge.partners.${key}.note`)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ───────── Closing CTA — plain page background, no photo/video ───────── */}
      <section className="flex min-h-[50vh] items-center py-24 md:py-32">
        <div className="mx-auto w-full max-w-7xl px-5 md:px-8" data-reveal>
          <h2 className="max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.04]">{t('contact.title')}</h2>
          <p className="measure mt-4 text-lg text-ink-soft">{t('contact.subtitle')}</p>
          <div className="mt-9">
            <WhatsAppCta size="lg" messageKey="concierge">
              {t('concierge.cta')}
            </WhatsAppCta>
          </div>
        </div>
      </section>
    </>
  );
}

Component.displayName = 'Concierge';

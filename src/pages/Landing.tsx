import { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { Check, Star } from '@phosphor-icons/react';
import { Seo } from '@/components/Seo';
import { WhatsAppCta } from '@/components/WhatsApp';
import { AmbientVideo } from '@/components/AmbientVideo';
import { ExperienceCard } from '@/components/ExperienceCard';
import { useLocale } from '@/hooks/useLocale';
import { EXPERIENCES } from '@/data/experiences';
import { LANDINGS, type LandingKey } from '@/data/landings';
import { routeKeyFromPath } from '@/data/paths';
import {
  breadcrumbSchema,
  faqSchema,
  organizationSchema,
  tripSchema,
} from '@/lib/schema';

// Reused verbatim from the home page's positioning block — the four pillars are
// the same claim on every landing, so they read from one copy source.
const POSITIONING_POINTS = ['curation', 'private', 'bilingual', 'whole'] as const;

/**
 * One component serves all keyword landings. Which landing it is comes from the
 * URL, not a prop, because vite-react-ssg mounts routes by lazy import and the
 * three landing routes all point here. `routeKeyFromPath` is the same reverse
 * lookup the language switcher uses, so a slug change can't desync them.
 */
export function Component() {
  const { t } = useTranslation();
  const locale = useLocale();
  const { pathname } = useLocation();

  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '55%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  const key = routeKeyFromPath(pathname) as LandingKey;
  const landing = LANDINGS[key];
  // Defensive: if a non-landing path ever mounted this, render nothing rather
  // than crash the prerender. In practice routes.tsx only wires the three keys.
  if (!landing) return null;

  const base = `landings.${landing.i18nKey}`;
  const title = t(`${base}.h1`);
  const intro = t(`${base}.intro`, { returnObjects: true }) as string[];
  const included = t(`${base}.included.items`, { returnObjects: true }) as {
    title: string;
    body: string;
  }[];
  const faqItems = t(`${base}.faq`, { returnObjects: true }) as { q: string; a: string }[];

  const related = landing.relatedExperiences
    .map((i18nKey) => EXPERIENCES.find((e) => e.i18nKey === i18nKey))
    .filter((e): e is (typeof EXPERIENCES)[number] => Boolean(e));

  return (
    <>
      <Seo
        locale={locale}
        routeKey={key}
        title={t(`${base}.meta.title`)}
        description={t(`${base}.meta.description`)}
        image={landing.ogImage}
        schema={[
          organizationSchema(locale),
          breadcrumbSchema(
            [
              { name: 'Caro Travel', key: 'home' },
              { name: t(`${base}.breadcrumb`), key },
            ],
            locale,
          ),
          tripSchema({
            name: title,
            description: t(`${base}.meta.description`),
            url: pathname,
            image: landing.heroImage,
          }),
          faqSchema(faqItems),
        ]}
      />

      {/* ───────── Hero ───────── */}
      <section ref={heroRef} className="relative isolate flex min-h-[72svh] items-end overflow-hidden">
        <motion.div
          style={reduce ? undefined : { y: imgY }}
          className="absolute inset-x-0 -top-[12%] -z-10 h-[124%]"
        >
          {/* No per-landing clip exists yet (`/video/${landing.i18nKey}.mp4` was
              a naming convention that was never fulfilled — see the SEO audit's
              SEO-004). Poster-only until real footage lands here; do not
              reintroduce the mp4 prop without adding the actual file. */}
          <AmbientVideo
            poster={landing.heroImage}
            alt={t(`${base}.heroAlt`)}
            priority
            kenburns
            className="size-full"
          />
        </motion.div>
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-t from-canvas/95 via-canvas/50 to-canvas/10"
          aria-hidden="true"
        />

        <motion.div
          style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
          className="mx-auto w-full max-w-7xl px-5 pb-16 pt-32 md:px-8 md:pb-24"
        >
          <div data-enter>
          <p className="kicker">{t(`${base}.eyebrow`)}</p>
          <h1 className="mt-5 max-w-4xl text-[clamp(2.25rem,5.5vw,4.5rem)] leading-[1] text-ink">
            {title}
          </h1>
          <p className="measure mt-6 text-lg leading-relaxed text-ink-soft">
            {t(`${base}.subtitle`)}
          </p>

          <div className="mt-9">
            <WhatsAppCta size="lg">{t('nav.cta')}</WhatsAppCta>
          </div>

          <p className="mt-8 flex items-center gap-2 text-sm text-ink-muted">
            <span className="flex" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} weight="fill" className="size-3.5 text-ember" />
              ))}
            </span>
            {t('hero.trustLine')}
          </p>
          </div>
        </motion.div>
      </section>

      {/* ───────── Intro: the unique, keyword-relevant prose ───────── */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <div className="measure space-y-5" data-reveal>
          {intro.map((para) => (
            <p key={para} className="text-lg leading-relaxed text-ink-muted">
              {para}
            </p>
          ))}
        </div>
      </section>

      {/* ───────── What's included ───────── */}
      <section className="bg-surface py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="kicker">{t(`${base}.included.eyebrow`)}</p>
          <h2 className="mt-4 max-w-3xl text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.06]">
            {t(`${base}.included.title`)}
          </h2>

          <dl className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4" data-reveal-stagger>
            {included.map((item) => (
              <div key={item.title} className="border-t border-ember/50 pt-5">
                <dt className="flex items-start gap-2 font-display text-lg">
                  <Check className="mt-1 size-4 shrink-0 text-ember" aria-hidden="true" />
                  {item.title}
                </dt>
                <dd className="mt-2.5 text-sm leading-relaxed text-ink-muted">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────── Related experiences ───────── */}
      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <h2 className="text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.06]">
            {t(`${base}.related.title`)}
          </h2>
          <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3" data-reveal-stagger>
            {related.map((exp) => (
              <ExperienceCard key={exp.i18nKey} exp={exp} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {/* ───────── Why Caro Travel (shared four pillars) ───────── */}
      <section className="bg-surface py-20 text-ink md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <h2 className="max-w-3xl text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.06]">
            {t(`${base}.why.title`)}
          </h2>
          <dl className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4" data-reveal-stagger>
            {POSITIONING_POINTS.map((point) => (
              <div key={point} className="border-t border-line pt-5">
                <dt className="font-display text-lg">{t(`positioning.points.${point}.title`)}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {t(`positioning.points.${point}.body`)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────── FAQ (mirrored into FAQPage schema) ───────── */}
      <section className="border-t border-line py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="kicker">{t('faq.eyebrow')}</p>
            <h2 className="mt-4 text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.06]">
              {t(`${base}.faqTitle`)}
            </h2>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {faqItems.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-lg marker:hidden">
                  {item.q}
                  <span
                    className="mt-2 shrink-0 text-ember transition-transform duration-300 group-open:rotate-45"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="measure mt-3 text-sm leading-relaxed text-ink-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Closing CTA — dark canvas text on the accent for WCAG contrast,
          matching the home page's closing band. ───────── */}
      <section className="bg-ember py-20 text-canvas md:py-24">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-5 md:flex-row md:items-center md:justify-between md:px-8">
          <h2 className="max-w-2xl text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.08] text-canvas">
            {t(`${base}.ctaTitle`)}
          </h2>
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

Component.displayName = 'Landing';

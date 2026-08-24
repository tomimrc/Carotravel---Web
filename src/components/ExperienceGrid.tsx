import { useTranslation } from 'react-i18next';
import { Clock, Users, Wine, Mountains, Van, Sparkle, type Icon } from '@phosphor-icons/react';
import type { Experience, ExperienceCategory } from '@/data/experiences';
import { experienceAnchorId } from '@/data/paths';
import { WhatsAppCta } from '@/components/WhatsApp';
import { AmbientVideo } from '@/components/AmbientVideo';

// Las Leñas' clip opens on a dead/uninteresting few seconds — skip into it.
const VIDEO_START_TIME: Record<string, number> = { lasLenas: 5 };

/**
 * Experience catalogue grid — the landing spot for "Ver experiencia" in the
 * cinematic journey above (there's no standalone detail route, so the CTA
 * scroll-links here instead of navigating away). One card per experience,
 * with a real photo, what's-included highlights as subtle pill badges, and
 * a WhatsApp CTA prefilled with the experience's name.
 */

const CAT_ICON: Record<ExperienceCategory, Icon> = {
  wine: Wine,
  mountain: Mountains,
  transfer: Van,
  bespoke: Sparkle,
};

export function ExperienceGrid({ experiences }: { experiences: Experience[] }) {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
      <div className="border-t border-line pt-12">
        <p className="kicker">{t('experiences.eyebrow')} · Mendoza</p>
        <h2 className="mt-3 max-w-2xl text-[clamp(2rem,4vw,3.25rem)] leading-[1.03]">
          {t('experiences.title')}
        </h2>
        <p className="measure mt-3 text-ink-muted">{t('experiences.subtitle')}</p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {experiences.map((exp) => (
          <ExperienceGridCard key={exp.i18nKey} exp={exp} />
        ))}
      </div>
    </section>
  );
}

function ExperienceGridCard({ exp }: { exp: Experience }) {
  const { t } = useTranslation();
  const base = `experiences.${exp.i18nKey}`;
  const title = t(`${base}.title`);
  const highlights = t(`${base}.highlights`, { returnObjects: true }) as string[];
  const CatIcon = CAT_ICON[exp.category];

  return (
    <article
      id={experienceAnchorId(exp.i18nKey)}
      className="lift group flex scroll-mt-24 flex-col overflow-hidden rounded-[var(--radius-card)] bg-surface-2 md:scroll-mt-28"
    >
      <div className="aspect-4/3 overflow-hidden">
        <AmbientVideo
          poster={exp.image}
          mp4={exp.video}
          mp4Mobile={exp.videoMobile}
          startTime={VIDEO_START_TIME[exp.i18nKey]}
          alt={t(`${base}.alt`)}
          imgClassName="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
          className="size-full"
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ember">
          <CatIcon weight="fill" className="size-3.5" aria-hidden="true" />
          {t(`experiences.categories.${exp.category}`)}
        </p>

        <h3 className="text-xl leading-tight">{title}</h3>

        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t(`${base}.summary`)}</p>

        {/* What's included — subtle pill badges, not a bullet list, so the
            card stays light even with four items. */}
        <ul className="mt-4 flex flex-1 flex-wrap content-start items-start gap-1.5">
          {highlights?.slice(0, 4).map((h) => (
            <li
              key={h}
              className="rounded-full border border-line px-2.5 py-1 text-[0.6875rem] leading-none text-ink-soft"
            >
              {h}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-4 text-xs text-ink-muted">
          {exp.durationHours && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 text-ember" aria-hidden="true" />
              {exp.durationHours[0]}–{exp.durationHours[1]} {t('experiences.hours')}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-3.5 text-ember" aria-hidden="true" />
            {t('experiences.guestsLabel')} {exp.maxGuests}
          </span>
        </div>

        <WhatsAppCta
          messageKey="experience"
          experienceName={title}
          size="sm"
          className="mt-5 w-full justify-center"
        >
          {t('experiences.cta')}
        </WhatsAppCta>
      </div>
    </article>
  );
}

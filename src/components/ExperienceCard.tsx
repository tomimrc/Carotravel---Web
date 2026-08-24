import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Clock, Wine, Users, Mountains, Van, Sparkle, type Icon } from '@phosphor-icons/react';
import type { Experience, ExperienceCategory } from '@/data/experiences';
import { priceDisplay } from '@/data/pricing';
import { experiencePath } from '@/data/paths';
import type { Locale } from '@/data/site';
import { AmbientVideo } from '@/components/AmbientVideo';
import { cn } from '@/lib/utils';

const CATEGORY: Record<ExperienceCategory, { icon: Icon; key: string }> = {
  wine: { icon: Wine, key: 'wine' },
  mountain: { icon: Mountains, key: 'mountain' },
  transfer: { icon: Van, key: 'transfer' },
  bespoke: { icon: Sparkle, key: 'bespoke' },
};

export function ExperienceCard({
  exp,
  locale,
  large = false,
}: {
  exp: Experience;
  locale: Locale;
  /** The lead tile in the editorial grid: taller frame, bigger type, video slot. */
  large?: boolean;
}) {
  const { t } = useTranslation();
  const base = `experiences.${exp.i18nKey}`;
  const title = t(`${base}.title`);
  const href = experiencePath(exp.i18nKey, locale);
  const price = priceDisplay(exp, locale, t);
  const cat = CATEGORY[exp.category];
  const CatIcon = cat.icon;

  return (
    <article className="lift group relative flex h-full flex-col">
      <Link
        to={href}
        className={cn(
          'block overflow-hidden rounded-[var(--radius-card)] bg-surface-2',
          large ? 'aspect-4/3 md:aspect-16/10' : 'aspect-4/5',
        )}
      >
        {/* Both tile sizes carry an ambient loop slot; the still is the
            poster and the LCP-safe base until a clip exists in /public/video.
            The lead (large) tile gets the full desktop clip; smaller tiles
            play the lighter mobile-cut clip at every breakpoint. */}
        <AmbientVideo
          poster={exp.image}
          mp4={large ? `/video/${exp.i18nKey}.mp4` : exp.videoMobile}
          mp4Mobile={exp.videoMobile}
          alt={t(`${base}.alt`)}
          kenburns={large}
          className="size-full"
          imgClassName="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col pt-5">
        {/* Category label sits BELOW the image, never overlaid on the photo. */}
        <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ember">
          <CatIcon weight="fill" className="size-3.5" aria-hidden="true" />
          {t(`experiences.categories.${cat.key}`)}
        </p>

        {/* Widened the large/small scale gap (was text-3xl/4xl vs text-2xl,
            a timid ~1 step) so the lead tile reads unmistakably as the pick,
            not just a bigger version of the same card. */}
        <h3 className={cn('leading-tight', large ? 'text-3xl md:text-5xl' : 'text-xl md:text-2xl')}>
          {/* Stretched link: the whole card is the target, but only one link is
              exposed to assistive tech, avoiding a duplicated-link announcement. */}
          <Link to={href} className="after:absolute after:inset-0 after:content-['']">
            {title}
          </Link>
        </h3>

        <p
          className={cn(
            'mt-3 flex-1 leading-relaxed text-ink-muted',
            large ? 'text-base md:max-w-xl' : 'text-sm',
          )}
        >
          {t(`${base}.summary`)}
        </p>

        <dl className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-xs text-ink-muted">
          {exp.durationHours && (
            <div className="flex items-center gap-1.5">
              <Clock className="size-3.5 text-ember" aria-hidden="true" />
              <dt className="sr-only">{t('experiences.durationLabel')}</dt>
              <dd>
                {exp.durationHours[0]}–{exp.durationHours[1]} {t('experiences.hours')}
              </dd>
            </div>
          )}
          {exp.wineries && (
            <div className="flex items-center gap-1.5">
              <Wine className="size-3.5 text-ember" aria-hidden="true" />
              <dt className="sr-only">{t('experiences.wineriesLabel')}</dt>
              <dd>
                {exp.wineries} {t('experiences.wineriesLabel').toLowerCase()}
              </dd>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Users className="size-3.5 text-ember" aria-hidden="true" />
            <dt className="sr-only">{t('experiences.guestsLabel')}</dt>
            <dd>
              {t('experiences.guestsLabel')} {exp.maxGuests} {t('experiences.guestsUnit')}
            </dd>
          </div>

          {/* Pushed right so the eye lands on it last, after the trip is sold. */}
          <div className="ms-auto flex items-center gap-1.5">
            <dt className="sr-only">{t('experiences.priceLabel')}</dt>
            <dd className={price.concrete ? 'font-medium text-ink' : 'text-ink-muted'}>
              {price.text}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

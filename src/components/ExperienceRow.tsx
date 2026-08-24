import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Clock, Wine, Mountains, Van, Sparkle, type Icon } from '@phosphor-icons/react';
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

/**
 * Directory-row layout (vita-travel.webflow.io "Featured Retreats"):
 * a plain text column — title, price, a meta list, the CTA — beside a small
 * inset photo, rows separated by hairlines instead of card chrome. Kept in
 * Caro's own type/colour/radius system rather than copying Vita's, per the
 * "similar style, not a reskin" call.
 */
export function ExperienceRow({
  exp,
  locale,
  /** The lone odd-one-out row spanning both grid columns — the photo gets a
      tighter cap so it doesn't balloon to half the page width. */
  wide = false,
}: {
  exp: Experience;
  locale: Locale;
  wide?: boolean;
}) {
  const { t } = useTranslation();
  const base = `experiences.${exp.i18nKey}`;
  const title = t(`${base}.title`);
  const href = experiencePath(exp.i18nKey, locale);
  const price = priceDisplay(exp, locale, t);
  const cat = CATEGORY[exp.category];
  const CatIcon = cat.icon;

  return (
    // h-full + flex-col so the CTA anchors to the SAME y-position across a
    // row pair regardless of how much text either side has — the grid row's
    // height already equals its tallest cell (default grid stretch), this
    // just makes the content fill that height instead of the button rising
    // to close whatever gap is left under shorter copy.
    <article className="group flex h-full flex-col py-10 md:py-12">
      <div className="flex flex-1 flex-col-reverse items-start gap-7 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
        {/* Identity (category + title) sits tight together; the summary and
            the price/meta facts are their own groups, separated with more
            room, per the tight-grouping / generous-separation rule. */}
        <div className="min-w-0 flex-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ember">
            <CatIcon weight="fill" className="size-3.5" aria-hidden="true" />
            {t(`experiences.categories.${cat.key}`)}
          </p>

          <h3 className="mt-2 text-2xl leading-tight md:text-[1.75rem]">
            <Link to={href} className="transition-colors hover:text-ember">
              {title}
            </Link>
          </h3>

          <p className="measure mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            {t(`${base}.summary`)}
          </p>

          {price.concrete && <p className="mt-4 text-sm font-medium text-ink">{price.text}</p>}

          {(exp.durationHours || exp.wineries) && (
            <dl className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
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
            </dl>
          )}
        </div>

        {/* Inset thumbnail, not full-bleed — the row's own quiet grid line
            does the framing, so the photo doesn't need a card to sit inside.
            Sharp corners (no radius), per request. */}
        <Link
          to={href}
          className={cn(
            'block aspect-[6/5] w-full shrink-0 overflow-hidden bg-surface-2',
            wide ? 'sm:w-[46%] lg:w-[36%]' : 'sm:w-[68%] lg:w-[54%]',
          )}
        >
          <AmbientVideo
            poster={exp.image}
            mp4={exp.video}
            mp4Mobile={exp.videoMobile}
            alt={t(`${base}.alt`)}
            className="size-full"
            imgClassName="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
          />
        </Link>
      </div>

      {/* Spans the row's own column width, under both the text and the
          photo. Left-aligned text, short (py-2). Filled with a tone a step
          off the section bg (surface-2, not surface) rather than a bare
          outline, so it doesn't fully disappear into the page at rest; the
          hover state swaps to the ink/canvas pair for a clear, high-contrast
          "pressed" state. Capped to a single-column width on the wide (odd
          row spanning both columns) variant, so it stays the same size as
          every other row's button instead of stretching across both. */}
      <Link
        to={href}
        className={cn(
          'mt-7 flex w-full items-center justify-start gap-2 rounded-full border border-line bg-surface-2 px-6 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-canvas',
          wide && 'lg:max-w-xl',
        )}
      >
        {t('experiences.cta')}
      </Link>
    </article>
  );
}

import { useTranslation } from 'react-i18next';
import { MapPin, Star } from '@phosphor-icons/react';
import { REVIEWS, type Review } from '@/data/reviews';
import { SITE } from '@/data/site';

/** The Google "G" mark — the recognised source cue for the review cards. */
export function GoogleG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
    </svg>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${rating} de 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        // Google's review stars are gold — a deliberate brand cue, kept even on
        // the ember page (like the WhatsApp-green float) so the cards read as
        // genuine Google Maps reviews.
        <Star
          key={i}
          weight="fill"
          className="size-4"
          style={{ color: i < rating ? '#fbbc05' : 'var(--color-line-strong)' }}
        />
      ))}
    </span>
  );
}

function ReviewCard({ r }: { r: Review }) {
  return (
    <li className="lift flex flex-col rounded-[var(--radius-card)] border border-line bg-surface p-6">
      <div className="flex items-center gap-3">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-full font-display text-base text-white"
          style={{ backgroundColor: r.color }}
          aria-hidden="true"
        >
          {r.initial}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-ink">{r.name}</p>
          {r.meta && <p className="truncate text-xs text-ink-muted">{r.meta}</p>}
        </div>
        <GoogleG className="size-5 shrink-0" />
      </div>

      <div className="mt-3.5 flex items-center gap-2.5">
        <Stars rating={r.rating} />
        <span className="text-xs text-ink-muted">{r.when}</span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{r.text}</p>
    </li>
  );
}

export function Reviews() {
  const { t } = useTranslation();
  // Split into two columns; the second is offset downward so the cards cascade
  // (Floria-style staggered layout) instead of sitting in tidy aligned rows.
  const columns: Review[][] = [
    REVIEWS.filter((_, i) => i % 2 === 0),
    REVIEWS.filter((_, i) => i % 2 === 1),
  ];

  return (
    <section className="bone-section bg-canvas border-t border-line py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6" data-reveal>
          <h2 className="max-w-2xl text-[clamp(2rem,4vw,3.25rem)] leading-[1.05]">
            {t('reviews.title')}
          </h2>
          <div className="flex items-center gap-3">
            <GoogleG className="size-7" />
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg text-ink">{SITE.reviews.rating.toFixed(1)}</span>
                <Stars rating={5} />
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">
                +{SITE.reviews.count} {t('reviews.source')}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
          <ul className="flex flex-col gap-6 sm:gap-8" data-reveal-stagger>
            {columns[0].map((r) => (
              <ReviewCard key={r.name + r.when} r={r} />
            ))}
          </ul>
          {/* Second column cascades down for the staggered look. */}
          <ul className="flex flex-col gap-6 sm:mt-16 sm:gap-8" data-reveal-stagger>
            {columns[1].map((r) => (
              <ReviewCard key={r.name + r.when} r={r} />
            ))}
          </ul>
        </div>

        {SITE.reviews.profileUrl && (
          <div className="mt-14 flex justify-center">
            <a
              href={SITE.reviews.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 rounded-full border border-line bg-surface py-3.5 pl-5 pr-6 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-2"
            >
              <GoogleG className="size-5 shrink-0" />
              {t('reviews.cta')}
              <MapPin
                weight="fill"
                className="size-4 shrink-0 text-ember transition-transform duration-300 group-hover:scale-110"
              />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

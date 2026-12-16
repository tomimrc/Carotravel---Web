import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { InstagramLogo, EnvelopeSimple, ChatCircle } from '@phosphor-icons/react';
import { useLocale } from '@/hooks/useLocale';
import { pathFor, type RouteKey } from '@/data/paths';
import { SITE, whatsappUrl } from '@/data/site';

const EXPLORE: { key: RouteKey; label: string }[] = [
  { key: 'concierge', label: 'nav.concierge' },
  { key: 'contact', label: 'nav.contact' },
];

// Keyword landings live in the footer, not the top nav: they are SEO entry
// points reached from search, and internal links from every page pass them the
// crawl signal they need without cluttering the primary navigation.
const SERVICES: { key: RouteKey; label: string }[] = [
  { key: 'wineTours', label: 'nav.wineTours' },
  { key: 'privateDriver', label: 'footer.services.privateDriver' },
  { key: 'airportTransfer', label: 'footer.services.airportTransfer' },
];

export function Footer() {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <footer className="mt-32 border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display text-2xl font-bold">Caro Travel</p>
            <p className="measure mt-3 text-sm leading-relaxed text-ink-muted">
              {t('footer.tagline')}
            </p>
            <p className="mt-4 text-sm text-ink-muted">
              +{SITE.reviews.count} · {SITE.reviews.rating.toFixed(1)}★ Google
            </p>
          </div>

          <nav aria-label={t('footer.explore')}>
            <p className="kicker">{t('footer.explore')}</p>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE.map((item) => (
                <li key={item.key}>
                  <Link
                    to={pathFor(item.key, locale)}
                    className="text-sm text-ink-soft transition-colors hover:text-ink"
                  >
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t('footer.services.title')}>
            <p className="kicker">{t('footer.services.title')}</p>
            <ul className="mt-4 space-y-2.5">
              {SERVICES.map((item) => (
                <li key={item.key}>
                  <Link
                    to={pathFor(item.key, locale)}
                    className="text-sm text-ink-soft transition-colors hover:text-ink"
                  >
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="kicker">{t('footer.contact')}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={whatsappUrl(t('whatsapp.generic'))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-ink"
                >
                  <ChatCircle className="size-4" />
                  {SITE.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SITE.email}`}
                  className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-ink"
                >
                  <EnvelopeSimple className="size-4" />
                  {SITE.email}
                </a>
              </li>
              <li>
                <a
                  href={SITE.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-ink"
                >
                  <InstagramLogo className="size-4" />
                  {SITE.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-14 border-t border-line pt-6 text-sm">
          <Link
            to={pathFor('careers', locale)}
            className="text-ink-soft underline decoration-line-strong underline-offset-4 transition-colors hover:text-ember hover:decoration-ember"
          >
            {t('footer.careersLink')}
          </Link>
        </p>

        <p className="mt-6 border-t border-line pt-6 text-xs text-ink-muted">
          © {new Date().getFullYear()} {SITE.name} · Mendoza, Argentina. {t('footer.rights')}
        </p>
      </div>

      {/* Oversized footer wordmark: the brand name stretched edge-to-edge as a
          closing logotype, deliberately clipped by the bottom edge (the glyph
          feet bleed off the page). `textLength` + `lengthAdjust` force the glyphs
          to span exactly 100% of the width at any viewport. The viewBox is shorter
          than the baseline (y=150), so the SVG's own overflow crops the lower band
          of the letters. Decorative — the brand name is already present above — so
          it is hidden from assistive tech. */}
      <div className="overflow-hidden px-4 md:px-8">
        <svg
          viewBox="0 0 1000 120"
          className="w-full select-none"
          role="presentation"
          aria-hidden="true"
        >
          <text
            x="0"
            y="150"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            className="fill-ember font-display"
            style={{ fontWeight: 600, fontSize: '210px' }}
          >
            CAROTRAVEL
          </text>
        </svg>
      </div>
    </footer>
  );
}

import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { List, X } from '@phosphor-icons/react';
import { useHeroReady } from '@/motion/heroReady';
import { useLocale } from '@/hooks/useLocale';
import { pathFor, alternatesFor, type RouteKey } from '@/data/paths';
import { LOCALES, type Locale } from '@/data/site';
import { WhatsAppCta } from '@/components/WhatsApp';
import { cn } from '@/lib/utils';

// Only routes that have a page. Keyword landings join this list as they ship —
// a nav link to a 404 costs more trust than a shorter nav costs discovery.
const NAV: { key: RouteKey; label: string }[] = [
  { key: 'concierge', label: 'nav.concierge' },
  { key: 'contact', label: 'nav.contact' },
];

const LOCALE_LABEL: Record<Locale, string> = { es: 'ES', en: 'EN', pt: 'PT' };

/**
 * The language switcher maps the *current* route across locales rather than
 * linking to each homepage — switching language mid-journey should keep you on
 * the same page, not restart the visit.
 */
function LanguageSwitcher({
  current,
  routeKey,
  onNavigate,
}: {
  current: Locale;
  routeKey: RouteKey;
  /** Closes the mobile menu drawer — only passed by the drawer's own copy. */
  onNavigate?: () => void;
}) {
  const { t } = useTranslation();
  const alternates = alternatesFor(routeKey);

  return (
    <div className="flex items-center gap-1" role="group" aria-label={t('a11y.changeLanguage')}>
      {LOCALES.map((l) => (
        <Link
          key={l}
          to={alternates[l]}
          hrefLang={l}
          aria-current={l === current ? 'true' : undefined}
          onClick={onNavigate}
          className={cn(
            'px-1.5 py-1 text-xs font-medium tracking-wider transition-colors',
            l === current ? 'text-ink' : 'text-ink-muted hover:text-ink',
          )}
        >
          {LOCALE_LABEL[l]}
        </Link>
      ))}
    </div>
  );
}

export function Header({ routeKey }: { routeKey: RouteKey }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const [open, setOpen] = useState(false);

  // Transparent, Vita-style, at rest — but the floating pill comes back once
  // you scroll (still wanted, just not the permanent state anymore). A
  // boolean flipped on threshold-cross, not per-frame React state, keeps it
  // cheap; the CSS transition does the actual animating.
  const [scrolled, setScrolled] = useState(false);
  // Whether the fixed pill currently sits over a light `.bone-section`
  // (only Reviews, for now) — see the `.header-on-light` comment in
  // index.css for why the text needs a colour flip there, not just here.
  const [overLight, setOverLight] = useState(false);

  // Lenis drives the native `window.scrollY` (see SmoothScroll), so a plain
  // scroll listener stays in sync with it — no separate scroll-tracking
  // runtime needed just for two threshold booleans. rAF-throttled so this
  // never runs more than once per frame under Lenis's own high-frequency
  // scroll events.
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      setScrolled(window.scrollY > 40);
      const bone = document.querySelector('.bone-section');
      const rect = bone?.getBoundingClientRect();
      // The pill sits roughly between 30px and 110px from the viewport top
      // across both its resting and scrolled states/breakpoints.
      setOverLight(!!rect && rect.top < 110 && rect.bottom > 30);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Waits on Home's two hero photos (see heroReady.ts) — "las letras y el
  // menú y el resto" appear together, once those load, not before. True on
  // every other page from the start, so nothing changes there.
  const heroReady = useHeroReady();

  return (
    // Fixed over whatever's behind it (the hero photo on Home, the flat
    // canvas elsewhere) — stacked directly under PromoTicker, which is fixed
    // above it; `<main>` carries matching top padding so page content still
    // clears both (Home's hero cancels that padding to sit flush under them
    // instead — see its own comment for why).
    <header
      className={cn(
        // w-full + overflow-x-hidden is a hard clamp: inset-x-0 alone only
        // pins the box's edges to the viewport, it doesn't stop content
        // inside (long nav labels, the language switcher, etc.) from
        // forcing the box itself wider than that on a narrow phone.
        'fixed inset-x-0 top-9 z-40 w-full overflow-x-hidden transition-opacity duration-500 md:top-10',
        heroReady ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      <div
        className={cn(
          'mx-auto flex items-center justify-between transition-all duration-500 ease-[var(--ease-out-expo)]',
          // Neither state carries its own background colour anymore — both
          // are pure `backdrop-filter: blur`, so the bar reads as whatever's
          // behind it (photo or plain canvas), just softened for contrast,
          // never a flat painted colour of its own.
          scrolled
            // No `w-full` here: the pill's width comes from max-w-5xl alone,
            // shrunk by the mx-4 margin on phones (mx-auto only centers a
            // box once its max-width is narrower than the viewport). Pairing
            // `w-full` with `mx-4` would size the box at 100% *plus* the
            // margins, overflowing the header's overflow-x-hidden clip on
            // the right only — the left margin stayed visible since the
            // parent starts at x=0, so the pill looked flush-right instead
            // of evenly inset.
            ? 'mx-4 mt-3 h-14 max-w-5xl rounded-full border border-line px-5 shadow-lg shadow-black/40 backdrop-blur-xl sm:mx-auto md:px-6'
            : 'w-full h-18 max-w-7xl border border-transparent px-5 backdrop-blur-md md:px-8',
          overLight && 'header-on-light',
        )}
      >
        <Link
          to={pathFor('home', locale)}
          onClick={() => setOpen(false)}
          className="font-display text-xl font-semibold tracking-tight text-ink"
        >
          Caro Travel
        </Link>

        <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
          {NAV.map((item) => (
            <NavLink
              key={item.key}
              to={pathFor(item.key, locale)}
              // Same bright white as the hero's subtitle copy (text-ink, not
              // the dimmer text-ink-muted) — active state adds weight
              // instead of a colour change, since both states now share
              // one colour.
              className={({ isActive }) =>
                cn('text-sm text-ink transition-opacity hover:opacity-80', isActive ? 'font-semibold' : 'opacity-90')
              }
            >
              {t(item.label)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden md:block">
            <LanguageSwitcher current={locale} routeKey={routeKey} />
          </div>
          <WhatsAppCta size="sm" className="hidden sm:inline-flex">
            {t('nav.cta')}
          </WhatsAppCta>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t('a11y.closeMenu') : t('a11y.openMenu')}
            className="p-1 text-ink lg:hidden"
          >
            {open ? <X size={22} /> : <List size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="w-full border-t border-line bg-canvas lg:hidden">
          <nav className="mx-auto w-full max-w-7xl px-5 py-4" aria-label="Mobile">
            {NAV.map((item) => (
              <Link
                key={item.key}
                to={pathFor(item.key, locale)}
                onClick={() => setOpen(false)}
                className="block border-b border-line py-3.5 font-display text-lg text-ink last:border-0"
              >
                {t(item.label)}
              </Link>
            ))}
            <div className="pt-4">
              <LanguageSwitcher current={locale} routeKey={routeKey} onNavigate={() => setOpen(false)} />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

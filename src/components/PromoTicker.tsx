import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Asterisk, Timer } from '@phosphor-icons/react';
import { useHeroReady } from '@/motion/heroReady';
import { whatsappUrl } from '@/data/site';
import { cn } from '@/lib/utils';

// Placeholder campaign values — confirm the real discount and offer terms
// with the owner before this goes live; this wires up the urgency mechanic
// (scrolling teaser + live countdown), not a committed promotion.
const DISCOUNT = '10%';

/** Always "2 days and some hours" out — end of day, two days from now. */
function nextDeadline(): number {
  const now = new Date();
  const deadline = new Date(now);
  deadline.setDate(now.getDate() + 2);
  deadline.setHours(23, 59, 59, 999);
  return deadline.getTime();
}

function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, '0');
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return days > 0
    ? `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Urgency strip above the header — a small infinite ticker (reuses the
 * regions marquee's keyframe at a faster clip, see .ticker-track in
 * index.css) plus a live countdown to a rolling weekly deadline. Fixed at the
 * very top, with <Header> fixed directly beneath it — both stay pinned as a
 * single floating unit over whatever's behind them (the hero photo on Home,
 * matching the Vita-style transparent nav; the flat canvas elsewhere), never
 * scrolling away. `<main>` carries top padding sized to both bars combined.
 */
export function PromoTicker() {
  const { t } = useTranslation();
  const [deadline] = useState(nextDeadline);
  // Computed only on the client, after mount — `nextDeadline()`/`Date.now()`
  // run once at SSG build time and again at hydration, potentially far apart
  // for a cached static page; seeding this from `useState` initializer would
  // hydrate with mismatched text. `null` renders nothing for one frame
  // instead of a wrong number.
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    setRemaining(deadline - Date.now());
    const id = window.setInterval(() => setRemaining(deadline - Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [deadline]);

  const message = t('ticker.message', { discount: DISCOUNT });
  const heroReady = useHeroReady();

  return (
    <div
      className={cn(
        'fixed inset-x-0 top-0 z-50 flex h-9 items-stretch border-b border-line bg-surface-2 text-xs text-ink-soft transition-opacity duration-500 md:h-10 md:text-[0.8125rem]',
        heroReady ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      <div className="ticker-group ticker-mask flex min-w-0 flex-1 items-center overflow-hidden">
        <div className="ticker-track flex shrink-0 items-center gap-8 pl-5 pr-8">
          {[0, 1].map((dup) => (
            <span
              key={dup}
              aria-hidden={dup === 1}
              className="flex shrink-0 items-center gap-8"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className="flex shrink-0 items-center gap-2.5 font-medium tracking-wide"
                >
                  <Asterisk weight="bold" className="size-3 text-ember" aria-hidden="true" />
                  {message}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <a
        href={whatsappUrl(t('whatsapp.promo'))}
        target="_blank"
        rel="noopener noreferrer"
        className="flex shrink-0 items-center gap-2 border-l border-line bg-surface-2 pl-4 pr-5 font-semibold text-ink transition-colors hover:text-ember"
      >
        <Timer weight="bold" className="size-3.5 text-ember" aria-hidden="true" />
        <span className="hidden text-ink-muted sm:inline">{t('ticker.endsIn')}</span>
        <span className="tabular-nums text-ember">{remaining === null ? '' : formatRemaining(remaining)}</span>
        <span className="hidden md:inline">{t('ticker.cta')}</span>
      </a>
    </div>
  );
}

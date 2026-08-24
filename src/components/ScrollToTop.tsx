import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { getLenis } from '@/lib/lenis';

/**
 * React Router doesn't reset scroll position on navigation the way a full
 * page load does — a link clicked from the bottom of a long page (the
 * footer, most often) lands the next page still scrolled to that same
 * offset, which reads as "landed on the footer" instead of the top of the
 * page. Resets to top on every pathname change.
 *
 * Skipped when the new URL carries a `#hash` — that's a same-page or
 * cross-page anchor link (e.g. `/travel-concierge#exp-fullDayWine`), and the
 * target page owns scrolling to that element itself (see Concierge.tsx).
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const prevPathname = useRef(pathname);

  useEffect(() => {
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;
    if (hash) return;

    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

import type { RouteRecord } from 'vite-react-ssg';
import { RouteError } from '@/app/RouteError';
import { LOCALES } from '@/data/site';
import { pathFor, type RouteKey } from '@/data/paths';

/**
 * Routes are generated per locale from the localized path map rather than
 * written by hand, so a slug can never drift between the map, the sitemap and
 * the hreflang tags — they all read from the same source.
 */
const PAGES: Record<Exclude<RouteKey, 'experiences'>, () => Promise<unknown>> = {
  home: () => import('@/pages/Home'),
  concierge: () => import('@/pages/Concierge'),
  contact: () => import('@/pages/Contact'),
  careers: () => import('@/pages/Careers'),
  // The three keyword landings share one data-driven component; it reads which
  // landing to render from the URL (see pages/Landing.tsx).
  wineTours: () => import('@/pages/Landing'),
  privateDriver: () => import('@/pages/Landing'),
  airportTransfer: () => import('@/pages/Landing'),
};

// 'experiences' is deliberately excluded — /experiencias has been retired;
// its cinematic journey + catalogue now live at the top of /travel-concierge.
const LIVE_KEYS: Exclude<RouteKey, 'experiences'>[] = [
  'home',
  'concierge',
  'contact',
  'careers',
  'wineTours',
  'privateDriver',
  'airportTransfer',
];

const children = LOCALES.flatMap((locale) =>
  LIVE_KEYS.map((key) => {
    const full = pathFor(key, locale);
    const rel = full.replace(/^\//, '');
    return rel
      ? { path: rel, lazy: PAGES[key] as never }
      : { index: true, lazy: PAGES[key] as never };
  }),
);

export const routes: RouteRecord[] = [
  {
    path: '/',
    lazy: () => import('@/app/Layout'),
    ErrorBoundary: RouteError,
    children,
  },
];

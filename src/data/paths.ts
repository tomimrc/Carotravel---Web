import { DEFAULT_LOCALE, LOCALES, type Locale } from './site';

/**
 * Localized URL map.
 *
 * Slugs are translated, not shared. A Spanish speaker searching "chofer privado
 * Mendoza" should land on /chofer-privado-mendoza, not /en/private-driver. The
 * keyword in the URL is a ranking signal, and it has to be in the language of
 * the query to earn it.
 */
export type RouteKey =
  | 'home'
  | 'experiences'
  | 'concierge'
  | 'contact'
  | 'careers'
  | 'wineTours'
  | 'privateDriver'
  | 'airportTransfer';

const SEGMENTS: Record<RouteKey, Record<Locale, string>> = {
  home: { es: '', en: '', pt: '' },
  experiences: { es: 'experiencias', en: 'experiences', pt: 'experiencias' },
  concierge: { es: 'travel-concierge', en: 'travel-concierge', pt: 'travel-concierge' },
  contact: { es: 'contacto', en: 'contact', pt: 'contato' },
  careers: {
    es: 'trabaja-con-nosotros',
    en: 'work-with-us',
    pt: 'trabalhe-conosco',
  },
  // Keyword landing pages — each targets one high-intent query per market.
  wineTours: {
    es: 'tours-de-bodegas-mendoza',
    en: 'wine-tours-mendoza',
    pt: 'tour-de-vinicolas-mendoza',
  },
  privateDriver: {
    es: 'chofer-privado-mendoza',
    en: 'private-driver-mendoza',
    pt: 'motorista-privativo-mendoza',
  },
  airportTransfer: {
    es: 'traslado-aeropuerto-mendoza',
    en: 'airport-transfer-mendoza',
    pt: 'traslado-aeroporto-mendoza',
  },
};

/** Absolute path for a route in a locale. Always leading slash, no trailing. */
export function pathFor(key: RouteKey, locale: Locale): string {
  const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;
  const seg = SEGMENTS[key][locale];
  return seg ? `${prefix}/${seg}` : prefix || '/';
}

/**
 * DOM id for an experience's card in the on-page catalogue grid on
 * `/travel-concierge`. Locale-independent (keyed by `i18nKey`, not the
 * localized slug) so a link can target `#exp-fullDayWine` regardless of
 * which language is active. Used to scroll-link into the catalogue instead
 * of routing to a standalone detail page (there is none).
 */
export function experienceAnchorId(i18nKey: string): string {
  return `exp-${i18nKey}`;
}

/**
 * Link to a single experience's card in the `/travel-concierge` catalogue
 * (there is no standalone detail route). Cross-page links land on the page
 * and jump to the card; same-page links (the journey CTAs) just scroll —
 * see `scrollToExperience` in ExperienceJourney.
 */
export function experiencePath(i18nKey: string, locale: Locale): string {
  return `${pathFor('concierge', locale)}#${experienceAnchorId(i18nKey)}`;
}

/** Reverse lookup: which route a pathname belongs to. Falls back to home. */
export function routeKeyFromPath(pathname: string): RouteKey {
  const parts = pathname.split('/').filter(Boolean);
  const seg = ((LOCALES as readonly string[]).includes(parts[0] ?? '') ? parts[1] : parts[0]) ?? '';
  if (!seg) return 'home';
  const found = (Object.keys(SEGMENTS) as RouteKey[]).find((k) =>
    LOCALES.some((l) => SEGMENTS[k][l] === seg),
  );
  return found ?? 'home';
}

/** Every static path, for the SSG include list and sitemap generation. */
export function allStaticPaths(): string[] {
  const keys = Object.keys(SEGMENTS) as RouteKey[];
  return LOCALES.flatMap((l) => keys.map((k) => pathFor(k, l)));
}

/**
 * Maps a route key across locales so the language switcher lands on the
 * equivalent page instead of dumping the visitor back on the homepage —
 * a small detail that measurably reduces bounce on multilingual sites.
 */
export function alternatesFor(key: RouteKey): Record<Locale, string> {
  return {
    es: pathFor(key, 'es'),
    en: pathFor(key, 'en'),
    pt: pathFor(key, 'pt'),
  };
}

/**
 * Keyword landing pages.
 *
 * Each landing targets ONE high-intent commercial query per market (see the IA
 * table in docs/ESTRATEGIA.md). They are not thin doorway pages: every landing
 * has its own H1, intro, FAQ and TouristTrip schema, and links out to the real
 * experiences — which is what keeps them indexable rather than flagged as
 * duplicate content.
 *
 * The set is data-driven so a fourth landing is a row here plus a copy block,
 * not a new component. `relatedExperiences` are i18nKeys from experiences.ts;
 * they render as real ExperienceCards so the landing shares one source of truth
 * with the catalogue instead of restating prices/durations that could drift.
 */

export type LandingKey = 'wineTours' | 'privateDriver' | 'airportTransfer';

export interface Landing {
  key: LandingKey;
  /** i18n root: landings.<i18nKey>.* */
  i18nKey: LandingKey;
  heroImage: string;
  /** Pre-cropped 1200×630 social-preview image — og:image/twitter:image need this exact aspect ratio, unlike heroImage which is a video poster. */
  ogImage: string;
  /** Experience i18nKeys surfaced as cards on the landing. */
  relatedExperiences: string[];
  /** How many FAQ entries this landing defines (drives the schema + render). */
  faqCount: number;
}

export const LANDINGS: Record<LandingKey, Landing> = {
  wineTours: {
    key: 'wineTours',
    i18nKey: 'wineTours',
    heroImage: '/img/uco-valley.jpg',
    ogImage: '/og/wine-tours.jpg',
    relatedExperiences: ['fullDayWine', 'ucoValley', 'halfDayWine'],
    faqCount: 4,
  },
  privateDriver: {
    key: 'privateDriver',
    i18nKey: 'privateDriver',
    heroImage: '/img/transfer.jpg',
    ogImage: '/og/private-driver.jpg',
    relatedExperiences: ['fullDayWine', 'highMountain', 'lasLenas'],
    faqCount: 4,
  },
  airportTransfer: {
    key: 'airportTransfer',
    i18nKey: 'airportTransfer',
    heroImage: '/img/potrerillos.jpg',
    ogImage: '/og/airport-transfer.jpg',
    relatedExperiences: ['fullDayWine', 'highMountain', 'bespoke'],
    faqCount: 4,
  },
};

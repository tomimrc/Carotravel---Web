/**
 * Experience catalogue.
 *
 * Copy is NOT stored here — only structure, slugs and facts. All prose lives in
 * the locale files so each market gets adapted copy rather than a translation.
 * `i18nKey` is the lookup root: experiences.<key>.title / .summary / .highlights
 */

export type ExperienceCategory = 'wine' | 'mountain' | 'transfer' | 'bespoke';

export interface Experience {
  slug: Record<'es' | 'en' | 'pt', string>;
  i18nKey: string;
  category: ExperienceCategory;
  /** Hours, as a range. Verified against the current site where available. */
  durationHours: [number, number] | null;
  /** Verified: private experiences seat up to 10. */
  maxGuests: number;
  wineries: number | null;
  image: string;
  /** Optional ambient loop for cinematic backgrounds (progressive enhancement). */
  video?: string;
  /** Portrait/handheld variant of `video`, served under 768px. */
  videoMobile?: string;
  /** Surfaced first on the home grid. */
  featured: boolean;
  /**
   * TODO: no prices are published on the current site and none were invented.
   * Competitors publish ranges ($120–$480 USD/person) — see BENCHMARKING.md for
   * why publishing a "desde" anchor is recommended.
   */
  fromPriceUsd: number | null;
}

export const EXPERIENCES: Experience[] = [
  {
    slug: {
      es: 'dia-completo-bodegas',
      en: 'full-day-wine-tour',
      pt: 'dia-completo-vinicolas',
    },
    i18nKey: 'fullDayWine',
    category: 'wine',
    durationHours: [8, 9],
    maxGuests: 10,
    wineries: 3,
    image: '/img/full-day-wine.jpg',
    video: '/video/fullDayWine.mp4',
    videoMobile: '/video/fullDayWine_mobile.mp4',
    featured: true,
    fromPriceUsd: null,
  },
  {
    slug: {
      es: 'medio-dia-bodega',
      en: 'half-day-wine-tour',
      pt: 'meio-dia-vinicola',
    },
    i18nKey: 'halfDayWine',
    category: 'wine',
    durationHours: [4, 5],
    maxGuests: 10,
    wineries: 1,
    image: '/img/half-day-wine.jpg',
    video: '/video/halfDayWine.mp4',
    videoMobile: '/video/halfDayWine_mobile.mp4',
    featured: true,
    fromPriceUsd: null,
  },
  {
    slug: {
      es: 'alta-montana-aconcagua',
      en: 'high-mountain-aconcagua',
      pt: 'alta-montanha-aconcagua',
    },
    i18nKey: 'highMountain',
    category: 'mountain',
    durationHours: [10, 12],
    maxGuests: 10,
    wineries: null,
    image: '/img/aconcagua.jpg',
    video: '/video/highMountain.mp4',
    videoMobile: '/video/highMountain_mobile.mp4',
    featured: true,
    fromPriceUsd: null,
  },
  {
    slug: {
      es: 'valle-de-uco',
      en: 'uco-valley',
      pt: 'vale-de-uco',
    },
    i18nKey: 'ucoValley',
    category: 'wine',
    durationHours: [9, 10],
    maxGuests: 10,
    wineries: 3,
    image: '/img/uco-valley.jpg',
    video: '/video/ucoValley.mp4',
    featured: true,
    fromPriceUsd: null,
  },
  {
    slug: {
      es: 'las-lenas',
      en: 'las-lenas',
      pt: 'las-lenas',
    },
    i18nKey: 'lasLenas',
    category: 'mountain',
    durationHours: [12, 14],
    maxGuests: 10,
    wineries: null,
    image: '/img/las-lenas.jpg',
    video: '/video/lasLenas.mp4',
    featured: false,
    fromPriceUsd: null,
  },
  {
    slug: {
      es: 'experiencia-a-medida',
      en: 'tailor-made-experience',
      pt: 'experiencia-sob-medida',
    },
    i18nKey: 'bespoke',
    category: 'bespoke',
    durationHours: null,
    maxGuests: 10,
    wineries: null,
    image: '/img/bespoke.jpg',
    video: '/video/bespoke.mp4',
    featured: true,
    fromPriceUsd: null,
  },
];

export function experienceBySlug(slug: string, locale: 'es' | 'en' | 'pt') {
  return EXPERIENCES.find((e) => e.slug[locale] === slug);
}

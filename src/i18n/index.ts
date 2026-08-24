import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import es from './locales/es.json';
import en from './locales/en.json';
import pt from './locales/pt.json';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/data/site';

/**
 * All three locales are bundled rather than lazy-loaded.
 *
 * Combined they gzip to roughly 7 kB — cheaper than the request waterfall a
 * lazy loader would introduce, and it keeps the prerender synchronous, which
 * matters because the static build has no browser to await a fetch in.
 *
 * Language is never auto-detected. It is derived from the URL segment, so a
 * given URL always renders the same HTML for crawlers and humans alike.
 */
i18n.use(initReactI18next).init({
  resources: {
    es: { translation: es },
    en: { translation: en },
    pt: { translation: pt },
  },
  lng: DEFAULT_LOCALE,
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: LOCALES as unknown as string[],
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

export default i18n;

/** Extracts the locale from a pathname. `/` and `/experiencias` are Spanish. */
export function localeFromPath(pathname: string): Locale {
  const seg = pathname.split('/').filter(Boolean)[0];
  return (LOCALES as readonly string[]).includes(seg ?? '') ? (seg as Locale) : DEFAULT_LOCALE;
}

/** Spanish lives at the root; other locales are prefixed. */
export function localePrefix(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? '' : `/${locale}`;
}

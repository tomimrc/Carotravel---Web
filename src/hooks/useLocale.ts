import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { localeFromPath } from '@/i18n';
import type { Locale } from '@/data/site';

/**
 * Derives the active locale from the URL and keeps i18next in sync.
 *
 * The URL is the single source of truth — never navigator.language. Auto
 * detection would make a given URL render different HTML for different
 * visitors, which breaks both the prerender and hreflang.
 */
export function useLocale(): Locale {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const locale = localeFromPath(pathname);

  useEffect(() => {
    if (i18n.language !== locale) void i18n.changeLanguage(locale);
  }, [locale, i18n]);

  // During SSR the effect never runs, so switch eagerly on the render pass too.
  if (i18n.language !== locale) i18n.changeLanguage(locale);

  return locale;
}

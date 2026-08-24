/**
 * Pricing display.
 *
 * Prices are not decided yet, so the UI slot is built but no number is invented.
 * A fabricated "desde USD 180" is the one placeholder that cannot safely ship:
 * unlike lorem text it looks finished, so nobody catches it in review, and a
 * wrong price on a travel site is a commercial promise the business has to
 * either honour or walk back with the customer.
 *
 * Instead the slot renders "Precio a consultar" — honest today, and the same
 * pattern the premium DMC references use. Publishing later is a two-step change:
 *   1. fill `fromPriceUsd` in experiences.ts
 *   2. flip PRICING_PUBLISHED to true
 * Until step 1 is done for a given experience, step 2 leaves it on "on request"
 * rather than showing a hole, so the flip can be partial and safe.
 */

import type { Experience } from './experiences';
import type { Locale } from './site';

/**
 * Master switch. Stays false until the "desde" anchor is agreed — see the
 * benchmarking note in docs/ESTRATEGIA.md; competitors publish USD 120–480 and
 * not publishing is currently the site's biggest CRO gap.
 */
export const PRICING_PUBLISHED = false;

export interface PriceDisplay {
  /** True when a real, agreed number is being shown. */
  concrete: boolean;
  text: string;
}

/**
 * `t` is passed in rather than imported so this stays a pure function that the
 * prerenderer can call per-locale without pulling in i18next runtime state.
 */
export function priceDisplay(
  exp: Experience,
  locale: Locale,
  t: (key: string) => string,
): PriceDisplay {
  if (!PRICING_PUBLISHED || exp.fromPriceUsd == null) {
    return { concrete: false, text: t('experiences.priceOnRequest') };
  }

  // Intl gives each market its own separator convention (1,200 vs 1.200) for
  // free — the currency stays USD because that is how the market quotes.
  const amount = new Intl.NumberFormat(locale === 'es' ? 'es-AR' : locale, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(exp.fromPriceUsd);

  return { concrete: true, text: `${t('experiences.priceFrom')} ${amount}` };
}

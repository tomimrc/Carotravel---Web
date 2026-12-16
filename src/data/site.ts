/**
 * Single source of truth for business facts.
 *
 * Every value here was verified against the live carotravel.com.ar on
 * 2026-07-20. Anything that could NOT be verified is marked TODO rather than
 * invented — fabricated addresses, hours or license numbers would surface in
 * LocalBusiness schema and Google Business Profile, where being wrong is worse
 * than being absent.
 */

export const SITE = {
  name: 'Caro Travel',
  legalName: 'Caro Travel',
  url: 'https://carotravel.com.ar',
  city: 'Mendoza',
  region: 'Mendoza',
  country: 'AR',
  description: {
    es: 'DMC en Mendoza que diseña viajes privados completos con itinerario, bodegas, gastronomía, traslados y chofer-guía bilingüe.',
    en: 'Mendoza DMC designing complete private trips with itineraries, wineries, dining, transfers and a bilingual driver-guide.',
    pt: 'DMC em Mendoza que planeja viagens privadas completas com roteiro, vinícolas, gastronomia, traslados e motorista-guia bilíngue.',
  },
  slogan: {
    es: 'La mayoría te lleva. Nosotros te lo armamos.',
    en: 'Most companies drive you there. We design the whole trip.',
    pt: 'A maioria leva você. Nós planejamos a viagem inteira.',
  },
  areasServed: [
    'Mendoza, Argentina',
    'Luján de Cuyo, Mendoza, Argentina',
    'Valle de Uco, Mendoza, Argentina',
    'Maipú, Mendoza, Argentina',
    'Cordillera de los Andes, Mendoza, Argentina',
  ],
  knowsAbout: {
    es: ['viajes privados en Mendoza', 'tours de bodegas', 'Valle de Uco', 'chofer privado', 'traslados al aeropuerto', 'itinerarios a medida'],
    en: ['private travel in Mendoza', 'Mendoza wine tours', 'Uco Valley', 'private drivers', 'airport transfers', 'custom itineraries'],
    pt: ['viagens privadas em Mendoza', 'tours de vinícolas', 'Vale do Uco', 'motorista privativo', 'traslados do aeroporto', 'roteiros personalizados'],
  },

  // Verified
  whatsapp: '5492615980590',
  phoneDisplay: '+54 9 261 598-0590',
  email: 'carotravel2025@gmail.com',
  instagram: 'https://instagram.com/carotravel2024',
  instagramHandle: '@carotravel2024',

  // Owner-confirmed (Dec 2026): past 100 and growing, so it is shown as "+100"
  reviews: {
    count: 100,
    rating: 5.0,
    source: 'Google',
    profileUrl:
      'https://www.google.com/maps/place/Caro+Travel+Transporte+Mendoza/@-33.3242204,-68.9954294,15z/data=!4m10!1m2!2m1!1scaro+travel+transporte+mendoza!3m6!1s0x802d85c5c20f68a7:0x700fbc8a2bb22d7c!8m2!3d-33.3242204!4d-68.976375!15sCh5jYXJsb3RyYXZlbCB0cmFuc3BvcnRlIG1lbmRvemFaICIeY2FybG90cmF2ZWwgdHJhbnNwb3J0ZSBtZW5kb3phkgEXc2lnaHRzZWVpbmdfdG91cl9hZ2VuY3maAURDaTlEUVVsUlFVTnZaRU5vZEhsalJqbHZUMnMxVGxwcVZuVlhhMnhSVjBWV1ptSkhUWGhWUmsxM1V6SnpNbHBXUlJBQuABAPoBBAgAEDk!16s%2Fg%2F11mdvs1w8p?entry=ttu&g_ep=EgoyMDI2MDgxMi4wIKXMDSoASAFQAw%3D%3D',
  },

  // TODO — NOT on the current site. Required before LocalBusiness schema ships:
  //   streetAddress, postalCode, geo lat/lng, openingHours, EVT/legajo number.
  // Leaving these empty is deliberate: incomplete schema beats wrong schema.
  address: null as null | {
    streetAddress: string;
    postalCode: string;
    lat: number;
    lng: number;
  },
  openingHours: null as null | string[],
  license: null as null | string,
} as const;

export const LOCALES = ['es', 'en', 'pt'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'es';

/** hreflang codes. es-AR because the primary domestic market is Buenos Aires. */
export const HREFLANG: Record<Locale, string> = {
  es: 'es-AR',
  en: 'en',
  pt: 'pt-BR',
};

/**
 * Builds a WhatsApp deep link with a message prefilled in the visitor's
 * language and naming the experience they were looking at. This is the single
 * highest-leverage conversion detail on the site: a pre-filled, specific first
 * message converts far better than an empty chat box, because it removes the
 * "what do I even say" hesitation.
 */
export function whatsappUrl(message: string): string {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}

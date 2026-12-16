import { SITE, type Locale } from '@/data/site';
import { pathFor, type RouteKey } from '@/data/paths';

/**
 * JSON-LD builders.
 *
 * IMPORTANT — no aggregateRating is emitted anywhere in this file, and that is
 * deliberate. The +100 reviews / 5.0 rating live on Caro Travel's Google Business
 * Profile. Google's structured-data policy prohibits marking up reviews you
 * collected on a third-party platform as your own `aggregateRating`; doing so
 * is a common cause of manual actions against local businesses. Those stars
 * already surface through the Business Profile itself. We display the rating as
 * on-page trust copy, which is allowed, and leave it out of the graph.
 *
 * If Caro Travel later collects first-party reviews on this site, an
 * aggregateRating node becomes legitimate and should be added then.
 */

/** TravelAgency is the correct type for a DMC — narrower than LocalBusiness. */
export function organizationSchema(locale: Locale) {
  return {
    '@type': ['TravelAgency', 'LocalBusiness'],
    '@id': `${SITE.url}/#organization`,
    name: SITE.name,
    legalName: SITE.legalName,
    url: SITE.url,
    logo: `${SITE.url}/icon-512.png`,
    description: SITE.description[locale],
    slogan: SITE.slogan[locale],
    email: SITE.email,
    telephone: `+${SITE.whatsapp}`,
    image: `${SITE.url}/og/default.jpg`,
    priceRange: '$$$',
    sameAs: [SITE.instagram, SITE.reviews.profileUrl],
    hasMap: SITE.reviews.profileUrl,
    areaServed: SITE.areasServed.map((name) => ({
      '@type': 'Place',
      name,
    })),
    knowsAbout: SITE.knowsAbout[locale],
    availableLanguage: ['Spanish', 'English', 'Portuguese'],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: `+${SITE.whatsapp}`,
      email: SITE.email,
      contactType: 'customer service',
      availableLanguage: ['Spanish', 'English', 'Portuguese'],
      areaServed: 'AR',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE.city,
      addressRegion: SITE.region,
      addressCountry: SITE.country,
      // streetAddress and postalCode omitted until verified — see data/site.ts.
      ...(SITE.address ? { streetAddress: SITE.address.streetAddress, postalCode: SITE.address.postalCode } : {}),
    },
    ...(SITE.address
      ? { geo: { '@type': 'GeoCoordinates', latitude: SITE.address.lat, longitude: SITE.address.lng } }
      : {}),
    ...(SITE.openingHours ? { openingHours: SITE.openingHours } : {}),
    inLanguage: locale,
  };
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    url: SITE.url,
    name: SITE.name,
    publisher: { '@id': `${SITE.url}/#organization` },
  };
}

/** Connects every URL to the WebSite and business entities in the same graph. */
export function webPageSchema(opts: {
  locale: Locale;
  title: string;
  description: string;
  url: string;
  image: string;
}) {
  return {
    '@type': 'WebPage',
    '@id': `${opts.url}#webpage`,
    url: opts.url,
    name: opts.title,
    description: opts.description,
    inLanguage: HREFLANG_BY_LOCALE[opts.locale],
    isPartOf: { '@id': `${SITE.url}/#website` },
    about: { '@id': `${SITE.url}/#organization` },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: opts.image,
    },
  };
}

const HREFLANG_BY_LOCALE: Record<Locale, string> = {
  es: 'es-AR',
  en: 'en',
  pt: 'pt-BR',
};

/** A single experience, typed as a bookable trip product. */
export function tripSchema(opts: {
  name: string;
  description: string;
  url: string;
  image: string;
  durationHours?: [number, number] | null;
}) {
  return {
    '@type': 'TouristTrip',
    name: opts.name,
    description: opts.description,
    url: `${SITE.url}${opts.url}`,
    image: `${SITE.url}${opts.image}`,
    provider: { '@id': `${SITE.url}/#organization` },
    touristType: ['Wine tourism', 'Luxury travel', 'Private tours'],
    itinerary: {
      '@type': 'ItemList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Mendoza', item: { '@type': 'Place', name: 'Mendoza, Argentina' } },
      ],
    },
    ...(opts.durationHours
      ? { subjectOf: { '@type': 'CreativeWork', abstract: `${opts.durationHours[0]}–${opts.durationHours[1]} hours` } }
      : {}),
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

export function breadcrumbSchema(
  trail: { name: string; key?: RouteKey; path?: string }[],
  locale: Locale,
) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: `${SITE.url}${crumb.path ?? pathFor(crumb.key ?? 'home', locale)}`,
    })),
  };
}

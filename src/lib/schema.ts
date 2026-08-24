import { SITE, type Locale } from '@/data/site';
import { pathFor, type RouteKey } from '@/data/paths';

/**
 * JSON-LD builders.
 *
 * IMPORTANT — no aggregateRating is emitted anywhere in this file, and that is
 * deliberate. The 85 reviews / 5.0 rating live on Caro Travel's Google Business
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
    url: SITE.url,
    email: SITE.email,
    telephone: `+${SITE.whatsapp}`,
    image: `${SITE.url}/og/default.jpg`,
    priceRange: '$$$',
    sameAs: [SITE.instagram],
    areaServed: {
      '@type': 'AdministrativeArea',
      name: 'Mendoza, Argentina',
    },
    availableLanguage: ['Spanish', 'English', 'Portuguese'],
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

import { Head } from 'vite-react-ssg';
import { HREFLANG, SITE, type Locale } from '@/data/site';
import { alternatesFor, type RouteKey } from '@/data/paths';
import { webPageSchema } from '@/lib/schema';

interface SeoProps {
  locale: Locale;
  routeKey: RouteKey;
  title: string;
  description: string;
  /** Overrides the alternates map — used by experience detail pages. */
  path?: string;
  image?: string;
  /** Extra JSON-LD graph nodes appended to the page's structured data. */
  schema?: object[];
  noindex?: boolean;
}

const OG_LOCALE: Record<Locale, string> = {
  es: 'es_AR',
  en: 'en_US',
  pt: 'pt_BR',
};

export function Seo({
  locale,
  routeKey,
  title,
  description,
  path,
  image = '/og/default.jpg',
  schema = [],
  noindex = false,
}: SeoProps) {
  const alternates = alternatesFor(routeKey);
  const canonicalPath = path ?? alternates[locale];
  const canonical = `${SITE.url}${canonicalPath}`;
  const ogImage = `${SITE.url}${image}`;
  const pageSchema = webPageSchema({
    locale,
    title,
    description,
    url: canonical,
    image: ogImage,
  });

  return (
    <Head>
      <html lang={HREFLANG[locale]} />
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta
        name="robots"
        content={
          noindex
            ? 'noindex,nofollow'
            : 'index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1'
        }
      />
      {!noindex && (
        <meta
          name="googlebot"
          content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1"
        />
      )}

      {/*
        hreflang. x-default points at Spanish because the domain is .com.ar and
        the largest single market is domestic (Buenos Aires) — sending an
        unmatched visitor to English would be the wrong default here.
      */}
      {(Object.keys(alternates) as Locale[]).map((l) => (
        <link key={l} rel="alternate" hrefLang={HREFLANG[l]} href={`${SITE.url}${alternates[l]}`} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={`${SITE.url}${alternates.es}`} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content={OG_LOCALE[locale]} />
      {(Object.keys(OG_LOCALE) as Locale[])
        .filter((l) => l !== locale)
        .map((l) => <meta key={l} property="og:locale:alternate" content={OG_LOCALE[l]} />)}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      <script type="application/ld+json">
        {JSON.stringify({ '@context': 'https://schema.org', '@graph': [pageSchema, ...schema] })}
      </script>
    </Head>
  );
}

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import fs from 'node:fs';
import { allStaticPaths } from './src/data/paths';
import { HREFLANG, LOCALES, SITE } from './src/data/site';
import { alternatesFor, type RouteKey } from './src/data/paths';

/**
 * Sitemap is generated from the same path map the router and hreflang tags read
 * from, so a slug change propagates everywhere at once instead of silently
 * leaving the sitemap pointing at a 404.
 */
// Files whose content actually feeds a given route, beyond the page component
// itself — so lastmod reflects real edits instead of every route sharing one
// build timestamp. Not git-blame-accurate (no repo history to read at build
// time), but honest to local mtimes, which is strictly better than the
// previous "today, always" on every deploy that preserves file times.
const ROUTE_SOURCE_FILES: Record<RouteKey, string[]> = {
  home: ['src/pages/Home.tsx'],
  concierge: ['src/pages/Concierge.tsx'],
  contact: ['src/pages/Contact.tsx'],
  careers: ['src/pages/Careers.tsx', 'src/components/CareersForm.tsx'],
  wineTours: ['src/pages/Landing.tsx', 'src/data/landings.ts'],
  privateDriver: ['src/pages/Landing.tsx', 'src/data/landings.ts'],
  airportTransfer: ['src/pages/Landing.tsx', 'src/data/landings.ts'],
  experiences: [],
};

function lastmodFor(key: RouteKey, locale: (typeof LOCALES)[number]): string {
  const files = [
    ...ROUTE_SOURCE_FILES[key],
    `src/i18n/locales/${locale}.json`,
  ].map((f) => path.resolve(__dirname, f));
  const mtimes = files
    .filter((f) => fs.existsSync(f))
    .map((f) => fs.statSync(f).mtime.getTime());
  const latest = mtimes.length > 0 ? Math.max(...mtimes) : Date.now();
  return new Date(latest).toISOString().slice(0, 10);
}

function writeSitemap(outDir: string) {
  // 'experiences' is deliberately excluded — /experiencias is retired.
  const keys: RouteKey[] = [
    'home',
    'concierge',
    'contact',
    'careers',
    'wineTours',
    'privateDriver',
    'airportTransfer',
  ];

  const urls = LOCALES.flatMap((locale) =>
    keys.map((key) => {
      const alternates = alternatesFor(key);
      const links = LOCALES.map(
        (l) =>
          `    <xhtml:link rel="alternate" hreflang="${HREFLANG[l]}" href="${SITE.url}${alternates[l]}"/>`,
      ).join('\n');
      return [
        '  <url>',
        `    <loc>${SITE.url}${alternates[locale]}</loc>`,
        `    <lastmod>${lastmodFor(key, locale)}</lastmod>`,
        `    <priority>${key === 'home' ? '1.0' : '0.8'}</priority>`,
        links,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE.url}${alternates.es}"/>`,
        '  </url>',
      ].join('\n');
    }),
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), xml);
  console.log(`[sitemap] ${urls.length} urls (${allStaticPaths().length} paths reserved)`);
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'carotravel-sitemap',
      apply: 'build',
      closeBundle() {
        const outDir = path.resolve(__dirname, 'dist');
        if (fs.existsSync(outDir)) writeSitemap(outDir);
      },
    },
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: {
    // Keep the initial payload small: the brief targets 95+ Lighthouse.
    // Vendor chunks are split so a copy change never busts the React cache.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('react-dom') || id.includes('/react/')) return 'react';
          if (id.includes('framer-motion') || id.includes('/motion-dom/') || id.includes('/motion-utils/'))
            return 'motion';
          if (id.includes('i18next')) return 'i18n';
        },
      },
    },
  },
});

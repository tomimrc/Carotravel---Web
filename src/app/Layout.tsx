import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { PromoTicker } from '@/components/PromoTicker';
import { WhatsAppFloat } from '@/components/WhatsApp';
import { SmoothScroll } from '@/components/SmoothScroll';
import { ScrollToTop } from '@/components/ScrollToTop';
import { routeKeyFromPath } from '@/data/paths';
import { trackContactClicks } from '@/lib/analytics';
import '@/i18n';

export function Component() {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const routeKey = routeKeyFromPath(pathname);

  useEffect(() => trackContactClicks(), []);

  return (
    <div className="flex min-h-dvh flex-col">
      <SmoothScroll />
      <ScrollToTop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ember focus:px-4 focus:py-2 focus:text-canvas"
      >
        {t('a11y.skipToContent')}
      </a>
      <PromoTicker />
      <Header routeKey={routeKey} />
      {/* Ticker (h-9/h-10) + Header (h-18), both fixed, sized here so every
          page's content clears them. Home's hero cancels this with a
          matching negative margin so it sits flush under the fixed bars
          instead — see HeroScene's own comment. */}
      <main id="main" className="flex-1 pt-[6.75rem] md:pt-[7rem]">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

Component.displayName = 'Layout';

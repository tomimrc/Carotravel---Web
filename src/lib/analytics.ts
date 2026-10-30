/**
 * Thin bridge to Google Tag Manager. The site only pushes named events to the
 * dataLayer; which tool receives them (GA4 today, Meta or Ads tomorrow) is
 * configured in the GTM container, so adding a destination never needs a deploy.
 *
 * Page views are not pushed here: GA4's enhanced measurement already records
 * the router's history changes as page_view.
 */
type Params = Record<string, string | number | undefined>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function track(event: string, params: Params = {}): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...params });
}

/**
 * One delegated listener instead of an onClick on every CTA: WhatsApp, email
 * and phone links are spread across header, landings, cards and footer, and a
 * new CTA added later is tracked without anyone remembering to wire it up.
 */
export function trackContactClicks(): () => void {
  function onClick(e: MouseEvent) {
    const link = (e.target as Element | null)?.closest?.('a[href]');
    if (!(link instanceof HTMLAnchorElement)) return;
    const href = link.href;
    // header / main / footer; the floating WhatsApp button lives outside all three.
    const location = link.closest('header, footer, main')?.tagName.toLowerCase() ?? 'floating';

    if (href.startsWith('https://wa.me/')) {
      track('whatsapp_click', { link_location: location, page_path: window.location.pathname });
    } else if (href.startsWith('mailto:')) {
      track('email_click', { link_location: location, page_path: window.location.pathname });
    } else if (href.startsWith('tel:')) {
      track('phone_click', { link_location: location, page_path: window.location.pathname });
    }
  }
  document.addEventListener('click', onClick, { capture: true });
  return () => document.removeEventListener('click', onClick, { capture: true });
}

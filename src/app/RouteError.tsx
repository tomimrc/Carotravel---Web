import { useEffect, useState } from 'react';
import { useLocation, useRouteError } from 'react-router-dom';
import { whatsappUrl } from '@/data/site';

const RETRY_KEY = 'ct-route-reload';
const RETRY_WINDOW_MS = 30_000;

/**
 * Inline copy on purpose: this is what renders when a chunk fails to load, so
 * it can't depend on the lazily loaded layout or its i18n bundle.
 */
const COPY = {
  es: { title: 'No pudimos cargar la página', reload: 'Volver a cargar', chat: 'Escribinos por WhatsApp' },
  en: { title: 'We couldn’t load this page', reload: 'Reload', chat: 'Message us on WhatsApp' },
  pt: { title: 'Não conseguimos carregar a página', reload: 'Recarregar', chat: 'Fale conosco no WhatsApp' },
};

/** True once per page and time window, so a real failure can't loop. */
function claimReload(path: string): boolean {
  try {
    const [lastPath, at] = (sessionStorage.getItem(RETRY_KEY) ?? '').split('|');
    if (lastPath === path && Date.now() - Number(at) < RETRY_WINDOW_MS) return false;
    sessionStorage.setItem(RETRY_KEY, `${path}|${Date.now()}`);
    return true;
  } catch {
    return false;
  }
}

/**
 * Every deploy renames the hashed assets and drops the old ones, so a tab left
 * open from before fails on its next navigation. The URL is already the right
 * one by then: reloading it picks up the new version and the visitor only sees
 * a slightly slower page change.
 */
export function RouteError() {
  const error = useRouteError();
  const { pathname } = useLocation();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    console.error(error);
    if (claimReload(pathname)) window.location.reload();
    else setFailed(true);
  }, [error, pathname]);

  if (!failed) return null;

  const copy = pathname.startsWith('/en') ? COPY.en : pathname.startsWith('/pt') ? COPY.pt : COPY.es;
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-5 text-center">
      <h1 className="text-3xl">{copy.title}</h1>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded-full bg-ember px-6 py-3 text-sm font-semibold text-canvas"
      >
        {copy.reload}
      </button>
      <a href={whatsappUrl('')} className="text-sm text-ember underline">
        {copy.chat}
      </a>
    </main>
  );
}

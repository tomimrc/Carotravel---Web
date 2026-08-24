import { useEffect, useState } from 'react';

/**
 * Tiny pub-sub so the fixed PromoTicker/Header (mounted once, site-wide, in
 * Layout) can wait for the Home hero's two photos to finish loading before
 * they appear — "both photos load together, then the letters and the menu".
 *
 * Defaults to ready everywhere, including during SSR/no-JS: only
 * HeroScene ever calls `setHeroReady(false)`, and only for as long as its
 * own photos are still decoding. Every other page never touches this, so
 * Header/PromoTicker render at full visibility there, same as before.
 */
let ready = true;
const listeners = new Set<(value: boolean) => void>();

export function setHeroReady(value: boolean) {
  if (ready === value) return;
  ready = value;
  listeners.forEach((listener) => listener(value));
}

export function useHeroReady() {
  const [state, setState] = useState(ready);
  useEffect(() => {
    listeners.add(setState);
    setState(ready);
    return () => {
      listeners.delete(setState);
    };
  }, []);
  return state;
}

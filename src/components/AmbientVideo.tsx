import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * Cinematic background surface.
 *
 * The real photograph is ALWAYS the base layer — it is the LCP element, it is
 * what the prerendered HTML / crawlers / no-JS clients see, and it is the poster
 * the visitor stares at until (or unless) a video actually starts playing. An
 * ambient loop is layered on top and cross-fades in ONLY once it is genuinely
 * playing (`onPlaying`). If the clip is missing, blocked from autoplay, or fails
 * to decode, the video stays transparent and the photo carries the section — so
 * the visitor never sees a paused player / play-button placeholder.
 *
 * This is why the redesign looks finished with zero video files, and why dropping
 * a clip into `public/video/` upgrades a section with no code change.
 */
interface AmbientVideoProps {
  /** Real photo, e.g. "/img/hero.jpg". A sibling ".webp" is used when present. */
  poster: string;
  /** Optional loop sources, in preference order. Point at files in /public/video. */
  webm?: string;
  mp4?: string;
  /** Portrait/handheld variants, served under 768px via a <source media> query. */
  webmMobile?: string;
  mp4Mobile?: string;
  className?: string;
  imgClassName?: string;
  /** Set on the hero only: marks the photo as the high-priority LCP fetch. */
  priority?: boolean;
  /** Slow ken-burns drift on the still, while no video is playing. */
  kenburns?: boolean;
  alt?: string;
  /**
   * Explicit override for whether this instance should fetch/play its clip.
   * Leave unset for the common case — the component gates itself on
   * IntersectionObserver, only activating once its wrapper nears the
   * viewport. Pass a boolean when the caller already knows better, e.g. a
   * scroll journey stacking every slide in the DOM from the start, where
   * "near the viewport" isn't the right signal (see ExperienceJourney).
   * Without this gating, every AmbientVideo on a page defaults to
   * `autoPlay` + `preload="auto"` on mount — several concurrent multi-MB
   * clips fetching/decoding at once (hero + a section three scrolls down)
   * was starving bandwidth/decode for all of them, hero included.
   */
  active?: boolean;
  /** Skip past a dead/uninteresting opening: seeks here on load and again every time the loop restarts. */
  startTime?: number;
}

export function AmbientVideo({
  poster,
  webm,
  mp4,
  webmMobile,
  mp4Mobile,
  className,
  imgClassName,
  priority = false,
  kenburns = false,
  alt = '',
  active,
  startTime,
}: AmbientVideoProps) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  // Once true, stays true — see the reveal effect below for why `pause`
  // deliberately no longer un-reveals it.
  const [revealed, setRevealed] = useState(false);
  // priority (the hero) is always "in view" from first paint; everything else
  // starts gated until the observer below says otherwise.
  const [inView, setInView] = useState(priority);
  const webpPoster = poster.replace(/\.jpg$/, '.webp');
  const hasVideo = Boolean(webm || mp4);
  const effectiveActive = active ?? inView;

  // Flip a clip "in view" once its wrapper is within ~1 viewport of the
  // visible area, instead of at mount — see the `active` doc above.
  useEffect(() => {
    if (priority || active !== undefined || !hasVideo || inView) return;
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [priority, active, hasVideo, inView]);

  // Kick off playback explicitly rather than trusting the autoplay attribute
  // alone: some engines only honour muted autoplay after an explicit play()
  // call. A rejected promise (autoplay policy, missing/broken file) is expected
  // and harmless — the poster simply stays visible.
  //
  // NOTE: the ambient loop is intentionally NOT gated on reduced-motion. It is
  // muted, slow and non-flashing decoration; the motion that reduced-motion
  // disables here is the parallax drift (handled by the caller), not this loop.
  useEffect(() => {
    if (!hasVideo) return;
    const el = videoRef.current;
    if (!el) return;
    if (!effectiveActive) {
      el.pause();
      return;
    }
    // Belt-and-suspenders for autoplay policy: the JSX `muted` attribute only
    // seeds the element's *default* muted state at parse time. React inserts
    // this node via the DOM API rather than the HTML parser, and some engines
    // gate muted-autoplay on the live `muted`/`defaultMuted` properties — set
    // them imperatively so a clip never silently fails to autoplay because of it.
    el.muted = true;
    el.defaultMuted = true;
    const attempt = () => el.play().catch(() => undefined);
    if (el.readyState >= 2) attempt();
    else {
      el.addEventListener('loadeddata', attempt, { once: true });
      // Only force a fresh load if nothing has started yet. When this
      // instance was gated (preload="none") until just now, the browser
      // never began fetching on its own, so `load()` is what actually kicks
      // it off. But when `effectiveActive` was already true on first render
      // (the hero, or an explicit `active` prop) the browser's native
      // resource-selection algorithm already started fetching the moment the
      // element + <source> were inserted — BEFORE this effect ever runs.
      // Calling `load()` on top of that aborts the in-flight request and
      // starts a duplicate one, which is exactly the "two requests, one
      // canceled" seen in the Network tab — and an aborted-then-restarted
      // fetch was leaving the element stuck at readyState 0 rather than
      // cleanly resuming from the second request.
      if (el.networkState === HTMLMediaElement.NETWORK_EMPTY) {
        el.load();
      }
    }
    // Belt-and-suspenders reveal: `canplay`/`playing` cover the normal case,
    // but some engines throttle both under power-saving or backgrounded-tab
    // conditions even once a frame is genuinely decoded and ready — which was
    // leaving a fully-loaded clip stuck invisible with no event to catch it
    // on. Poll `readyState` directly for a while as a last resort; it costs
    // nothing once cleared and needs no browser event to cooperate.
    const poll = window.setInterval(() => {
      if (el.readyState >= 2) {
        setRevealed(true);
        window.clearInterval(poll);
      }
    }, 300);
    const stopPolling = window.setTimeout(() => window.clearInterval(poll), 8000);
    return () => {
      el.removeEventListener('loadeddata', attempt);
      window.clearInterval(poll);
      window.clearTimeout(stopPolling);
    };
  }, [hasVideo, effectiveActive]);

  // `startTime` skips a dead opening. `loop` restarts natively from 0, so
  // `timeupdate` re-seeks past it every cycle too — there's no dedicated
  // "loop restarted" event to hook instead.
  useEffect(() => {
    if (!hasVideo || !startTime) return;
    const el = videoRef.current;
    if (!el) return;
    const seek = () => {
      if (el.currentTime < startTime) el.currentTime = startTime;
    };
    el.addEventListener('loadedmetadata', seek);
    el.addEventListener('timeupdate', seek);
    return () => {
      el.removeEventListener('loadedmetadata', seek);
      el.removeEventListener('timeupdate', seek);
    };
  }, [hasVideo, startTime]);

  return (
    <div ref={wrapperRef} className={cn('relative overflow-hidden', className)}>
      <picture>
        <source srcSet={webpPoster} type="image/webp" />
        <img
          src={poster}
          alt={alt}
          fetchPriority={priority ? 'high' : undefined}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={cn(
            'size-full object-cover',
            kenburns && !revealed && !reduce && 'kenburns',
            imgClassName,
          )}
        />
      </picture>

      {hasVideo && (
        <video
          ref={videoRef}
          autoPlay={effectiveActive}
          muted
          loop
          playsInline
          preload={effectiveActive ? 'auto' : 'none'}
          poster={poster}
          controls={false}
          disablePictureInPicture
          controlsList="nodownload nofullscreen noremoteplayback"
          // Multiple independent signals reveal the clip — belt and suspenders,
          // since different engines are inconsistent about which of these
          // actually fire (see the readyState poll above for the last resort).
          // Deliberately NOT un-revealing on `pause`: a paused frame looks
          // identical to the poster, so there's nothing to hide, and looping
          // media can legitimately pause/resume between cycles in some engines
          // — flickering back to the poster every loop would look broken.
          onLoadedData={() => setRevealed(true)}
          onCanPlay={() => setRevealed(true)}
          onPlaying={() => setRevealed(true)}
          onError={() => setRevealed(false)}
          aria-hidden="true"
          tabIndex={-1}
          className={cn(
            'ambient-video pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-[1200ms] ease-[var(--ease-out-expo)]',
            revealed ? 'opacity-100' : 'opacity-0',
          )}
        >
          {webmMobile && <source src={webmMobile} type="video/webm" media="(max-width: 767px)" />}
          {mp4Mobile && <source src={mp4Mobile} type="video/mp4" media="(max-width: 767px)" />}
          {webm && <source src={webm} type="video/webm" />}
          {mp4 && <source src={mp4} type="video/mp4" />}
        </video>
      )}
    </div>
  );
}

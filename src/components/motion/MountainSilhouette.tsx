/**
 * Generated Andes silhouette — the one foreground-occlusion asset the brief
 * calls for (FASE 20: no cutout photo exists yet in public/img). Built as
 * layered SVG paths rather than a photo cutout: same physical-occlusion
 * effect (it's an opaque shape sitting in front of the type, z3 in
 * DepthScene), zero network weight, infinitely crisp at any size, and
 * trivially recolorable to match the section it sits in. Swap for a real
 * photographic cutout later with no change to DepthScene itself — this
 * component only needs to keep exporting the same shape contract.
 *
 * `variant="ridge"` — three layered ranges (far/mid/near) for atmospheric
 * depth, tall enough to read clearly and cross whatever sits behind it
 * (Hero). `variant="peak"` — one dramatic Aconcagua-style summit, tall
 * enough to cross a full-height wordmark.
 *
 * The near layer is deliberately NOT the same flat canvas tone as the
 * section scrim behind it — that was the bug in the first pass: an opaque
 * silhouette filled with the exact background colour is invisible against a
 * same-coloured scrim. It now carries an ember rim-light along the ridge
 * line and two faint snow-caps, so it reads as a mountain even at rest.
 */
export function MountainSilhouette({
  variant = 'ridge',
  className,
}: {
  variant?: 'ridge' | 'peak';
  className?: string;
}) {
  if (variant === 'peak') {
    return (
      <svg
        viewBox="0 0 1200 900"
        preserveAspectRatio="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M0 900 L0 620 L180 430 L260 500 L430 190 L560 340 L640 260 L760 460 L860 380 L1000 560 L1080 480 L1200 640 L1200 900 Z"
          fill="var(--color-canvas)"
        />
        <path d="M430 190 L560 340 L495 372 L430 190 Z" fill="var(--color-ember)" opacity="0.55" />
        <path d="M430 190 L365 355 L495 372 Z" fill="var(--color-canvas)" />
        <path
          d="M180 430 L260 500 L430 190 L560 340 L640 260 L760 460 L860 380 L1000 560 L1080 480 L1200 640"
          stroke="var(--color-ember)"
          strokeWidth="4"
          strokeLinejoin="round"
          opacity="0.5"
          fill="none"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 1600 700"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      {/* Far range — hazy, dusty-brown atmospheric-perspective layer */}
      <path
        d="M0 700 L0 520 L160 460 L300 500 L460 420 L620 480 L780 430 L940 490 L1100 440 L1260 495 L1420 450 L1600 500 L1600 700 Z"
        fill="oklch(0.6 0.045 62)"
        opacity="0.4"
      />
      {/* Mid range — medium umber */}
      <path
        d="M0 700 L0 430 L140 350 L260 400 L400 300 L520 380 L660 330 L800 410 L940 340 L1080 420 L1220 360 L1360 430 L1500 370 L1600 410 L1600 700 Z"
        fill="oklch(0.44 0.06 55)"
        opacity="0.92"
      />
      {/* Near range — dark umber, the actual occluding silhouette */}
      <path
        d="M0 700 L0 380 L120 260 L220 330 L360 140 L470 260 L580 190 L700 340 L820 250 L960 150 L1080 300 L1220 210 L1340 320 L1460 240 L1600 340 L1600 700 Z"
        fill="oklch(0.3 0.055 48)"
      />
      {/* Ridge rim-light — warm highlight along the crest */}
      <path
        d="M0 380 L120 260 L220 330 L360 140 L470 260 L580 190 L700 340 L820 250 L960 150 L1080 300 L1220 210 L1340 320 L1460 240 L1600 340"
        stroke="var(--color-ember)"
        strokeWidth="4"
        strokeLinejoin="round"
        opacity="0.55"
        fill="none"
      />
      {/* Snow-caps — the four tallest peaks, sized to the peak's height */}
      <path d="M311 200 L360 140 L403 196 L358 182 Z" fill="oklch(0.97 0.008 95)" opacity="0.95" />
      <path d="M918 202 L960 150 L1002 198 L958 186 Z" fill="oklch(0.97 0.008 95)" opacity="0.92" />
      <path d="M552 218 L580 190 L610 216 L579 208 Z" fill="oklch(0.97 0.008 95)" opacity="0.85" />
      <path d="M1195 238 L1220 210 L1247 236 L1219 228 Z" fill="oklch(0.97 0.008 95)" opacity="0.85" />
    </svg>
  );
}

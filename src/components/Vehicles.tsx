/**
 * Vehicle line-art to represent the private fleet: a sedan (small groups), a
 * passenger van (up to 11) and both together for larger groups. Hand-drawn SVG is normally avoided,
 * but the owner explicitly asked for vehicle illustrations, so these are built as
 * clean geometric side-profile line-art that inherits `currentColor`.
 */

interface ArtProps {
  className?: string;
}

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 3.5,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

function SedanShape() {
  return (
    <>
      <path
        {...stroke}
        d="M20 88 L20 74 C20 70 22 68 27 67 L64 64 L92 45 C96 41 101 39 108 39 L154 39 C162 39 168 42 173 48 L194 64 L228 67 C240 68 242 73 242 82 L242 88"
      />
      {/* cabin glass */}
      <path {...stroke} d="M108 42 L153 42 L166 58 L97 58 Z" />
      <line {...stroke} x1="131" y1="42" x2="131" y2="58" />
      {/* wheels */}
      <circle {...stroke} cx="74" cy="88" r="15" />
      <circle {...stroke} cx="74" cy="88" r="5" />
      <circle {...stroke} cx="196" cy="88" r="15" />
      <circle {...stroke} cx="196" cy="88" r="5" />
    </>
  );
}

function VanShape() {
  return (
    <>
      <path
        {...stroke}
        d="M14 100 L14 56 L40 35 C43 32 47 31 52 31 L230 31 C239 31 244 35 244 44 L244 100"
      />
      <line {...stroke} x1="14" y1="100" x2="244" y2="100" />
      {/* window band */}
      <path {...stroke} d="M44 41 L224 41 L224 61 L26 61 L26 55 Z" />
      <line {...stroke} x1="92" y1="41" x2="92" y2="61" />
      <line {...stroke} x1="140" y1="41" x2="140" y2="61" />
      <line {...stroke} x1="188" y1="41" x2="188" y2="61" />
      {/* sliding door */}
      <line {...stroke} x1="150" y1="61" x2="150" y2="100" />
      {/* wheels */}
      <circle {...stroke} cx="64" cy="100" r="16" />
      <circle {...stroke} cx="64" cy="100" r="5" />
      <circle {...stroke} cx="200" cy="100" r="16" />
      <circle {...stroke} cx="200" cy="100" r="5" />
    </>
  );
}

export function SedanArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 262 110" className={className} role="img" aria-label="Auto privado">
      <SedanShape />
    </svg>
  );
}

export function VanArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 262 122" className={className} role="img" aria-label="Van privada">
      <VanShape />
    </svg>
  );
}

/** A convoy of the same vehicles, all standing on the van's ground line. */
export function FleetArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 786 122" className={className} role="img" aria-label="Flota de vehículos privados">
      <g transform="translate(0 13)">
        <SedanShape />
      </g>
      <g transform="translate(262 0)">
        <VanShape />
      </g>
      <g transform="translate(524 0)">
        <VanShape />
      </g>
    </svg>
  );
}

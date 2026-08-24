---
name: Caro Travel
description: Dark cinematic editorial DMC site for private, curated travel through Mendoza wine country
colors:
  canvas: "#211c19"
  surface: "#28221f"
  surface-2: "#312a26"
  ink: "#f4ede2"
  ink-soft: "#c9bdae"
  ink-muted: "#a4938a"
  ember: "#c1602c"
  ember-deep: "#a24f28"
  ember-wash: "#3f2417"
  tan: "#cbab84"
  line: "#f5ecdd1f"
  line-strong: "#f5ecdd42"
typography:
  display:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 6vw, 4.5rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.02em"
rounded:
  card: "10px"
  pill: "9999px"
spacing:
  sm: "0.625rem"
  md: "1.25rem"
  lg: "1.75rem"
components:
  button-primary:
    backgroundColor: "{colors.ember}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.pill}"
    padding: "0 1.5rem"
  button-primary-hover:
    backgroundColor: "{colors.ember-deep}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 1.5rem"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 1.5rem"
  card-experience:
    backgroundColor: "{colors.surface-2}"
    rounded: "{rounded.card}"
---

# Design System: Caro Travel

## 1. Overview

**Creative North Star: "The Gallery Wall at Golden Hour"**

Caro Travel reads like a warm near-black gallery room built to make Andes and vineyard photography glow, not like a SaaS dashboard or a stock-photo tour operator's brochure. One saturated accent — burnt sienna ember, the color of golden hour light over the mountains — carries every call to attention on the page; everything else is a disciplined, warm-neutral dark scale. The system explicitly rejects the "warm-limestone + Malbec + brass" premium-consumer palette PRODUCT.md names as the domestic wine-tourism default, and it rejects the generic, English-only, stock-photography look of the Mendoza wine-tour competitors named there (Vistalba, Trout & Wine, Ampora). It is exclusive and discreet, never loud: confidence is built through curation, restraint, and one consistent voice, not through ornament.

Motion is a second author of the mood, not a decoration bolted on afterward: sections resolve into place with a rise-plus-blur reveal keyed to `animation-timeline: view()`, hero copy loads in a soft staggered entrance, and cinematic ambient loops (dust motes, drifting cloud bodies, Ken Burns drift on hero photography) keep the page feeling alive without ever calling attention to themselves. Every animated surface has a fully visible base state, so prerendered HTML, no-JS clients and `prefers-reduced-motion` users see the same content.

**Key Characteristics:**
- Warm near-black canvas (never pure black) that makes photography the brightest thing on the page
- Exactly one saturated accent (ember) — the "single accent" discipline, never a rainbow of brand colors
- Bricolage Grotesque display + Hanken Grotesk body: a display-grotesque/humanist pairing, not two similar sans faces
- Motion always transform/opacity/filter-blur, exponential ease-out, never bounce or elastic
- One deliberate light break (the Reviews "bone section") — proof that the system can invert intentionally without abandoning the locked-dark theme elsewhere

## 2. Colors

A warm near-black dark theme with a single saturated accent; the only sanctioned departure is one scoped light section reserved for the review-wall.

### Primary
- **Ember** (`#c1602c` / `oklch(0.672 0.178 46)`): the single accent — primary CTA fill, kickers, icon accents, focus rings, selection color. Never diluted into a secondary or tertiary hue.
- **Ember Deep** (`#a24f28` / `oklch(0.590 0.162 44)`): primary button hover state only.
- **Ember Wash** (`#3f2417` / `oklch(0.300 0.072 46)`): low-opacity ember field, reserved for glow/backdrop treatments behind key focal copy.

### Neutral
- **Canvas** (`#211c19` / `oklch(0.186 0.010 52)`): page background. Warm near-black, never true `#000` — flat black kills the sense of depth the photography needs.
- **Surface** (`#28221f` / `oklch(0.230 0.012 52)`): first-level raised surface (cards, panels).
- **Surface 2** (`#312a26` / `oklch(0.278 0.014 52)`): second-level raised surface (nested tiles, media frames).
- **Ink** (`#f4ede2` / `oklch(0.958 0.008 82)`): primary text on canvas. ≈15:1 contrast — nowhere near the 4.5:1 floor.
- **Ink Soft** (`#c9bdae` / `oklch(0.808 0.010 80)`): secondary text, de-emphasized copy that still needs to read easily.
- **Ink Muted** (`#a4938a` / `oklch(0.688 0.014 76)`): the dimmest text allowed. Clears 4.5:1 on canvas — this is the floor, not a target to dim past.
- **Tan** (`#cbab84` / `oklch(0.800 0.048 66)`): rare non-accent highlight, used sparingly outside the ember system.
- **Line / Line Strong** (`#f5ecdd1f` / `#f5ecdd42`): hairline borders on dark surfaces, translucent off-white at 12%/26% opacity.

### Named Rules
**The One-Accent Rule.** Ember is the only saturated color in the system. If a second saturated hue shows up anywhere outside the one scoped bone-section exception, it's a bug, not a design decision.

**The Never-Pure-Black Rule.** Canvas sits at `oklch` lightness 0.186, never `#000`. Pure black flattens the photography this system exists to showcase.

**The Bone Section Exception.** The Reviews section only inverts to a bright, warm off-white theme (`--color-canvas: oklch(0.95 0.016 75)` and matching ink/surface/line swaps) because it needs to read as a real Google-Maps review wall, not sit embedded in the same near-black canvas as the rest of the page. It is the one deliberate, scoped light break in an otherwise locked-dark theme — never a precedent for inverting anywhere else.

## 3. Typography

**Display Font:** Bricolage Grotesque (with `ui-sans-serif, system-ui, sans-serif` fallback)
**Body Font:** Hanken Grotesk (with `ui-sans-serif, system-ui, sans-serif` fallback)

**Character:** A display grotesque with real personality paired against a warm, highly legible humanist sans — contrast on the display/humanist axis, not two similar geometric faces stacked on top of each other. Both fonts are self-hosted `woff2`; nothing is pulled from a `<link>` to Google Fonts in production.

### Hierarchy
- **Display / H1–H3** (weight 500, `clamp(2.5rem, 6vw, 4.5rem)` ceiling, line-height 1.02, letter-spacing `-0.02em`): hero headings, section titles. `text-wrap: balance` keeps lines even. Never pushed past `-0.04em` tracking — tighter reads as cramped, not designed.
- **Body / p** (weight 400, `1rem`, line-height ~1.5): running copy, `text-wrap: pretty` to reduce orphans, capped near 64ch (`.measure` utility) for readability.
- **Label / Kicker** (weight 600, `0.75rem`, letter-spacing `0.02em`, ember color): the restrained replacement for a grey-caps eyebrow — used at most once per three sections, never as default scaffolding on every section.

### Named Rules
**The Bricolage-Not-Fraunces Rule.** Display type is Bricolage Grotesque specifically because Fraunces sits on the reflex-reject list for this system — it is the over-used "editorial serif" AI default. This system stays grotesque.
**The Restrained Kicker Rule.** Kickers use ember color and a short drawn rule (`.kicker-line`), never grey small-caps, and are budgeted to roughly one in three sections — not attached to every section by reflex.

## 4. Elevation

The system is flat by design; there is no drop-shadow vocabulary anywhere in the codebase. Depth comes from three other channels instead: surface-level stepping (canvas → surface → surface-2, each a measured lightness step apart), a fixed film-grain overlay at 5% opacity blended with `mix-blend-mode: overlay` across the whole viewport, and motion (parallax drift, Ken Burns scale, scroll-tied reveals) that reads as physical depth without a single `box-shadow`. Interactive lift is conveyed by `translateY` transform on hover (`.lift`, buttons), never by growing a shadow.

### Named Rules
**The No-Shadow Rule.** Depth is surface-stepping, grain, and motion — never `box-shadow`. A card that needs to feel "raised" gets promoted to `surface-2`, not a drop shadow.

## 5. Components

### Buttons
- **Shape:** full pill (`rounded-full`, `{rounded.pill}`) on every variant, no exceptions.
- **Primary:** ember fill, canvas-dark text (`bg-ember text-canvas`) — the highest-contrast, most commercial CTA, carrying the single-accent discipline into the interactive layer.
- **Outline:** transparent fill, `line-strong` border, text `ink`; hover fills to `surface` with `canvas` text.
- **Ghost:** transparent, `ink` text, hover fills `surface-2`.
- **WhatsApp (reserved variant):** the one deliberate exception to the ember-only rule — WhatsApp's own green (`#25D366` / `#0b3d1f` text), used only for the floating WhatsApp affordance where brand recognition outweighs palette purity.
- **Hover / Focus:** every variant lifts `-translate-y-0.5` on hover and settles flat on active — transform/opacity/color only, `300ms` at `var(--ease-out-expo)`. Focus ring is a 2px ember outline with 3px offset.
- **Sizes:** `sm` (h-9), `md` (h-11, default), `lg` (h-13) — height and horizontal padding scale together, text stays the same weight.

### Cards (Experience tiles)
- **Corner Style:** `var(--radius-card)`, 10px — a gentle curve, not the over-rounded 24–40px this system explicitly avoids.
- **Background:** `surface-2`, media frame `overflow-hidden`.
- **Shadow Strategy:** none (see Elevation). Depth reads from the surface step plus the `.lift` hover translate plus a `1.03` image scale on hover.
- **Border:** none on the card itself; a single `border-line` hairline separates the meta row (duration/wineries/guests/price) beneath the copy.
- **Media:** every tile carries an ambient video/poster slot (`AmbientVideo`), with `kenburns` drift on the lead tile only.
- **Category label:** sits below the image as ember-colored label text with a filled icon — never overlaid on the photograph itself.

### Inputs / Fields (Contact form)
- **Style:** no box at all — bottom-border-only fields (`border-b border-line-strong`, transparent background), consistent with the system's flat/no-shadow discipline.
- **Focus:** border color shifts to `ember`, no glow or ring.
- **Label:** uppercase-adjacent label styling matching the kicker's letter-spacing, muted ink color.
- **Placeholder:** `ink-muted` at reduced opacity — kept legible, not dimmed past the 4.5:1 floor.

### Navigation
- **Style:** sticky header, transparent-to-solid transition is left for scroll state; desktop nav is a flat `gap-9` row of `font-sans` links; brand wordmark set in `font-display`.
- **Mobile:** a full-width dropdown panel below a `border-line` divider; each link gets its own `border-b border-line` row, `font-display text-lg`, last item unbordered.
- **Active state:** handled via `NavLink`'s `isActive` render prop, styled through `cn()` rather than a separate active class.

### Signature Component: Scroll Reveal System
`[data-reveal]`, `[data-reveal-stagger]`, `[data-reveal-stagger-lg]` and `[data-rise]` attributes drive every scroll-triggered entrance via native `animation-timeline: view()` — no JS observer, no layout-shifting class toggle. Base state is fully visible so prerendered HTML, no-JS clients and reduced-motion users see complete content; only capable, motion-consenting browsers get the rise-plus-blur resolve. Staggered variants offset each child's `animation-range` by a few percent so grids resolve item-by-item rather than as one flat block.

## 6. Do's and Don'ts

### Do:
- **Do** keep ember as the only saturated color on the page; every other color is a warm neutral step.
- **Do** use full-pill radius (`rounded-full`) for every button variant, and the 10px card radius for every card — never scale a card radius up toward 24–40px.
- **Do** build depth from surface-stepping, grain, and motion, never from `box-shadow`.
- **Do** keep every scroll-driven reveal's base state fully visible — prerendered HTML, no-JS, and `prefers-reduced-motion` must always show complete content.
- **Do** ease motion out with `var(--ease-out-expo)` (`cubic-bezier(0.16, 1, 0.3, 1)`) — settled, not bouncy.
- **Do** budget the ember kicker/label pattern to roughly one section in three; it is voice, not scaffolding.

### Don't:
- **Don't** reach for the "warm-limestone + Malbec + brass" premium-consumer palette — PRODUCT.md names it directly as the domestic wine-tourism cliché this system exists to avoid.
- **Don't** ship anything that reads gimmicky, futuristic, gaming-adjacent, overanimated, or like a generic tourism-agency template — the explicit anti-pattern list from `docs/PROMPT.md`.
- **Don't** add a second saturated accent color anywhere outside the WhatsApp button's reserved green exception.
- **Don't** invert to a light theme anywhere except the one scoped Reviews "bone section" — that inversion is deliberate and singular, not a pattern to repeat.
- **Don't** use Fraunces or any serif "editorial" display face — Bricolage Grotesque is the deliberate substitute for that reflex-reject choice.
- **Don't** tighten display letter-spacing past `-0.04em`, or push the display size clamp above `~6rem` — cramped or shouting both break the register.
- **Don't** use bounce or elastic easing anywhere in the motion system.
- **Don't** gate any content's visibility behind a class-triggered transition — reveals must enhance an already-visible default, never create it.
- **Don't** copy Vita Travel's or Fitzroy Travel's branding, composition, code, or copy — they are motion-quality references only (per `docs/PROMPT.md`), never a visual source to lift from.

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * MENSIA — Surface palette.
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Brand hue lives in `constants` (BLOOM / COLORS). This file owns only the
 * things that change between light and dark: canvas, card, ink, fills, chrome.
 *
 * ── The rule that shapes everything here ──────────────────────────────────
 *
 * **Never plain white. Never plain black.**
 *
 * A previous pass set `bg: '#FFFFFF'` and `bg: '#000000'`, which forced a
 * second mistake: with a pure-white canvas and a pure-white card, the two are
 * literally the same colour, so shadow alone can't separate them and every
 * card had to grow a hairline border. Borders on soft pastel cards read as
 * *outlines around stickers* — the exact opposite of a premium surface.
 *
 * Mensia separates surfaces the way paper does: the canvas is warm white
 * falling to blush, and the card is cream — a touch *lighter and cooler* than
 * the blush it sits on. That ~2% luminance step plus a wide warm shadow is
 * enough. No card in the app carries a border.
 *
 * Dark mode is plum ink, not charcoal. Neutral grey drains the warmth out of
 * every pastel laid on it; a red-violet undertone keeps rose and lavender
 * feeling like the same brand at night.
 *
 * ── Contrast ─────────────────────────────────────────────────────────────
 *
 * Enforced by `theme/contrast.test.ts`, not by good intentions. Text values
 * are measured against BOTH ends of the canvas gradient, because a body label
 * that clears AA at the top of the page and fails at the bottom is still a
 * failure — it just fails somewhere you weren't looking.
 */

export interface ThemePalette {
  // ---- Canvas & surfaces -------------------------------------------------
  /** App background — the flat fallback. The live gradient comes from atmosphere. */
  bg: string;
  /** The bottom stop of the canvas gradient. Text must clear AA here too. */
  bgDeep: string;
  /** Recessed background for grouped/inset sections. */
  bgSecondary: string;
  /** Card surface. Cream in light, plum in dark. */
  card: string;
  /** A card sitting on top of another card. */
  cardElevated: string;
  /**
   * Semi-transparent card. Lets the live atmosphere read through so secondary
   * cards sit *in* the canvas rather than punching an opaque hole in it.
   */
  cardQuiet: string;
  /**
   * Real glass — used only where content passes behind the surface (tab bar,
   * FAB, sheet headers). Pair with a BlurView; the colour alone is not glass.
   */
  cardGlass: string;
  /** Hairline highlight along a card's lit edge, aligned to atmosphere.lightAngle. */
  cardRim: string;
  /**
   * Card outline. **Transparent by design.** Kept in the type because a few
   * components still reference it, and because leaving it here documents the
   * decision: if this ever becomes visible, the canvas has gone flat white
   * again and the real fix is upstream.
   */
  cardBorder: string;
  /** Very subtle wash tinted toward the current phase, used behind the hero. */
  canvasTint: string;

  // ---- Text --------------------------------------------------------------
  /** Warm near-black. Never #000 — pure black on blush reads as a hole. */
  text: string;
  textSecondary: string;
  /** Decorative only: chevrons, dots, placeholders. Below the 4.5:1 text bar. */
  textTertiary: string;
  /** Text drawn on top of a filled brand-color surface. */
  onAccent: string;

  // ---- Fills & lines -----------------------------------------------------
  /** Subtle fill: unselected pills, progress tracks, chart grids. Rose-tinted. */
  fill: string;
  /** A step stronger — pressed states, dividers on colored surfaces. */
  fillStrong: string;
  /** Hairline separator. Used rarely; shadow and space do most of the work. */
  separator: string;
  divider: string;
  trackNeutral: string;

  // ---- Controls ----------------------------------------------------------
  inputBg: string;
  inputBorder: string;
  pillBg: string;
  pillBorder: string;
  switchTrack: string;

  // ---- Chrome ------------------------------------------------------------
  tabBarBg: string;
  tabBarBorder: string;
  blurTint: 'light' | 'dark';

  /** Scrim behind modals and bottom sheets. Warm, so it dims without greying. */
  scrim: string;

  // ---- Ambient -----------------------------------------------------------
  /** Fallback canvas ramp. Live values come from theme/atmosphere.ts. */
  auroraBackdrop: string[];
  auroraOrbs: string[];
  waveA: string;
  waveB: string;
  droplet: string;
  dropletBorder: string;
  glassTint: string;
  glassBorder: string;
  glassHighlight: string;
}

export const lightPalette: ThemePalette = {
  // Warm white → blush. The canvas is the first thing that tells you this app
  // is soft, and it does that before a single card has rendered.
  // Deepened from #FFFAF7 / #FBEFF1. Measured, not eyeballed: against the
  // cream card the old top-of-canvas gave a **2.16%** luminance step while the
  // bottom gave 10%, so a card at the top of a screen had almost nothing to
  // float against and one at the bottom looked fine. That is why the app read
  // as "weak" in a way that moved around depending on where you scrolled —
  // the profile card on Settings and the hero on Home are both top-of-page.
  // These give 5.1% and 15%, so the step is real everywhere and still small
  // enough to stay paper-like.
  //
  // Darkening the canvas is NOT a free move, which `contrast.test.ts` caught
  // immediately. It raises contrast for the dark *text* on it, but it lowers
  // contrast for every mid-tone **mark** — anything sitting between the canvas
  // and black gets squeezed from the light side. `gold.deep` fell to 2.89:1
  // against the new bgDeep and had to come down with it. Any future move here
  // has to re-check the `deep` values, not just the text ones.
  bg: '#FEF6F3',
  bgDeep: '#F8E8EC',
  bgSecondary: '#F6E6EA',
  // Cream: lighter and slightly cooler than the blush beneath it, which is
  // what lets a card float without an outline.
  card: '#FFFDFB',
  cardElevated: '#FFFFFF',
  cardQuiet: 'rgba(255,253,251,0.66)',
  cardGlass: 'rgba(255,253,251,0.72)',
  cardRim: 'rgba(255,255,255,0.95)',
  // Deliberately invisible — see the note in the interface.
  cardBorder: 'transparent',
  canvasTint: 'rgba(231,115,151,0.05)',

  text: '#241A20',
  textSecondary: '#6E5F67',
  textTertiary: '#9A8A92',
  onAccent: '#FFFFFF',

  // Rose-tinted rather than neutral grey: a grey fill on a blush canvas looks
  // like a dead pixel region, a rose fill looks like a lighter petal.
  fill: 'rgba(168,68,106,0.055)',
  fillStrong: 'rgba(168,68,106,0.11)',
  separator: 'rgba(168,68,106,0.09)',
  divider: 'rgba(168,68,106,0.08)',
  trackNeutral: 'rgba(168,68,106,0.08)',

  inputBg: 'rgba(255,255,255,0.78)',
  inputBorder: 'rgba(168,68,106,0.10)',
  pillBg: 'rgba(255,255,255,0.72)',
  pillBorder: 'transparent',
  switchTrack: 'rgba(168,68,106,0.16)',

  // 0.88, not 0.80. At the lower value the blurred content scrolling behind
  // the bar stayed legible enough to read as a *smudge* rather than as frosted
  // glass — a label sliding under the bar looked like dirt on the screen.
  tabBarBg: 'rgba(255,251,249,0.88)',
  tabBarBorder: 'rgba(168,68,106,0.07)',
  blurTint: 'light',

  scrim: 'rgba(48,28,38,0.34)',

  auroraBackdrop: ['#FFFAF7', '#FEF6F4', '#FDF2F2', '#FBEFF1'],
  auroraOrbs: [
    'rgba(231,115,151,0.13)',
    'rgba(188,163,222,0.11)',
    'rgba(247,181,142,0.09)',
  ],
  waveA: 'rgba(188,163,222,0.07)',
  waveB: 'rgba(231,115,151,0.07)',
  droplet: 'rgba(255,255,255,0.55)',
  dropletBorder: 'rgba(255,255,255,0.75)',
  glassTint: 'rgba(255,253,251,0.72)',
  glassBorder: 'rgba(36,26,32,0.06)',
  glassHighlight: 'rgba(255,255,255,0.92)',
};

export const darkPalette: ThemePalette = {
  /**
   * Plum ink. Night in the garden, not a server room.
   *
   * ── Canvas down, cards up ────────────────────────────────────────────────
   *
   * The two moved in opposite directions on purpose. Dark mode read as one
   * undifferentiated dark mass: the canvas at #120E14 and the card at #1C161F
   * are close enough that a card had to be found rather than seen, and the
   * feedback was simply that everything was "very dark".
   *
   * Dropping the canvas and lifting the card widens the gap from both ends at
   * once, which is the only way to get separation without making the night
   * itself pale. The canvas also picks up indigo (#0E0A16) so the plum has
   * somewhere cool to sit against, and the cards gain violet (#261E30) so they
   * read as *lit* panes rather than as grey.
   *
   * Lifting the card costs pastel-on-card contrast, which `contrast.test.ts`
   * enforces at 4.5:1 — checked before changing it: the worst pastel (coral)
   * goes 7.76 → 7.01, so there is a wide margin left.
   */
  bg: '#0E0A16',
  bgDeep: '#160F24',
  bgSecondary: '#1A1327',
  card: '#261E30',
  cardElevated: '#302645',
  cardQuiet: 'rgba(38,30,48,0.66)',
  cardGlass: 'rgba(38,30,48,0.68)',
  cardRim: 'rgba(255,255,255,0.08)',
  cardBorder: 'transparent',
  canvasTint: 'rgba(231,115,151,0.08)',

  text: '#F7F1F4',
  textSecondary: '#ABA0A8',
  textTertiary: '#776C74',
  onAccent: '#FFFFFF',

  fill: 'rgba(255,255,255,0.065)',
  fillStrong: 'rgba(255,255,255,0.13)',
  separator: 'rgba(255,255,255,0.10)',
  divider: 'rgba(255,255,255,0.08)',
  trackNeutral: 'rgba(255,255,255,0.11)',

  inputBg: 'rgba(255,255,255,0.06)',
  inputBorder: 'rgba(255,255,255,0.09)',
  pillBg: 'rgba(255,255,255,0.07)',
  pillBorder: 'transparent',
  switchTrack: 'rgba(255,255,255,0.17)',

  tabBarBg: 'rgba(18,14,20,0.88)',
  tabBarBorder: 'rgba(255,255,255,0.08)',
  blurTint: 'dark',

  scrim: 'rgba(9,6,11,0.62)',

  auroraBackdrop: ['#0E0A16', '#130D1E', '#180F28', '#1E1332'],
  auroraOrbs: [
    'rgba(231,115,151,0.16)',
    'rgba(188,163,222,0.15)',
    'rgba(226,180,92,0.09)',
  ],
  waveA: 'rgba(188,163,222,0.09)',
  waveB: 'rgba(231,115,151,0.09)',
  droplet: 'rgba(255,255,255,0.15)',
  dropletBorder: 'rgba(255,255,255,0.22)',
  glassTint: 'rgba(28,22,31,0.74)',
  glassBorder: 'rgba(255,255,255,0.10)',
  glassHighlight: 'rgba(255,255,255,0.12)',
};

export const palettes = { light: lightPalette, dark: darkPalette };

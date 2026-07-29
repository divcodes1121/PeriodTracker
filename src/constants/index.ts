/**
 * ═══════════════════════════════════════════════════════════════════════════
 * MENSIA — Brand colour.
 * "Gentle care for every cycle."
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * The identity is a GARDEN, not a chart. Everything here descends from one
 * decision: the app's four cycle phases are drawn as a **year in a garden**
 * rather than four arbitrary highlighter hues.
 *
 *    Menstrual   Rose      — the bloom at full colour, then letting go
 *    Follicular  Sage      — new growth, first leaves
 *    Ovulation   Gold      — the day the light peaks
 *    Luteal      Lavender  — dusk, cooling, folding inward
 *
 * Bloom → leaf → sun → dusk → back to bloom. It spans plant *and* sky, and it
 * closes on itself, which is what a cycle is. That is the reason this reads as
 * Mensia and not as "another pink period tracker": the pink is one station on
 * a journey, not the whole map.
 *
 * ── Three hard rules ────────────────────────────────────────────────────────
 *
 * 1. **Never plain white, never plain black.** The light canvas is warm white
 *    falling to blush; the dark canvas is plum ink. A pastel identity on #FFF
 *    looks like an unfinished wireframe, because there is nothing for the
 *    pastel to be soft *against*.
 *
 * 2. **A pastel never carries text.** Blossom is 1.87:1 on cream — beautiful as
 *    a petal fill, illegible as a label background. Every hue therefore ships
 *    in three values:
 *
 *       pastel  the petal      fills, illustrations, dark-mode text
 *       deep    the stem       ≥3:1 on cream — dots, rings, strokes, legends
 *       ink     the soil       ≥4.5:1 on cream — text, glyphs, filled buttons
 *
 *    Reach for the wrong one and `theme/contrast.test.ts` fails. That test is
 *    the enforcement mechanism for this comment.
 *
 * 3. **Phase is never carried by colour alone — see PHASE_GLYPH.** This is not
 *    a courtesy; it is forced by measurement. Running the four phase hues
 *    through a CVD validator gives, for the best on-brand set achievable:
 *
 *        normal vision   dE 15.3 worst adjacent pair   PASS
 *        deuteranopia    dE  3.1 worst adjacent pair   FAIL
 *
 *    Deuteranopia confuses pink and green *by definition*, and no reshuffling
 *    of four soft hues fixes it — the earlier Rose/Peach/Gold/Lavender set was
 *    worse still (dE 0.7 between peach and gold, i.e. literally the same
 *    colour to a deutan reader, and only 6.8 to everyone else).
 *
 *    So colour was demoted to *reinforcement* and **shape was promoted to
 *    carrier**: drop, leaf, sun, moon. Four silhouettes nobody can confuse at
 *    10px, in any vision, in greyscale, in a print-out.
 */

// ───────────────────────────────────────────────────────────────────────────
// The garden — raw hues
// ───────────────────────────────────────────────────────────────────────────

/**
 * Every brand hue in its three values. This is the real palette; `COLORS`
 * below is a flattened view of it kept for the screens that already import it.
 */
export const BLOOM = {
  /** Blossom Pink — the lightest petal. Fills and illustration only. */
  blossom: { pastel: '#FFB0CA', deep: '#D13275', ink: '#B43065' },
  /** Rose — the signature. Menstrual phase, primary brand mark. */
  rose: { pastel: '#FE8AB0', deep: '#D13275', ink: '#B43065' },
  /** Peach — warmth. An accent hue, deliberately NOT a phase (see below). */
  peach: { pastel: '#FFB785', deep: '#CA621C', ink: '#AE4226' },
  /** Soft Coral — the accent that stops the palette going saccharine. */
  coral: { pastel: '#FF8B72', deep: '#D8552E', ink: '#AE4226' },
  /**
   * Muted Gold — ovulation, achievements, premium. Never yellow-neon.
   *
   * `deep` came down from `#B6810F` when the canvas was deepened for card
   * separation. At 2.89:1 on the new `bgDeep` it no longer cleared the 3:1 a
   * graphical object needs. Gold is always the hue that breaks first here: it
   * is the one whose `deep` sits highest in luminance, so it has the least room
   * to give when the surface underneath it darkens. Scaled 10% down its own
   * channels, which holds the hue — 3.49:1 on blush, 4.07:1 on cream.
   */
  gold: { pastel: '#FFC025', deep: '#A4740E', ink: '#815A00' },
  /** Lavender — luteal, calm, Self-Care. */
  lavender: { pastel: '#C29EF8', deep: '#8D5ED2', ink: '#673CA0' },
  /** Lilac — the palest cool. Backgrounds and tints, never a stroke. */
  lilac: { pastel: '#DFC8FB', deep: '#8D5ED2', ink: '#673CA0' },
  /** Sage — new growth. The follicular phase, streaks, "you're doing fine". */
  sage: { pastel: '#51C885', deep: '#2D8C58', ink: '#246D44' },
  /** Sky — hydration and sleep only. Borrowed, not brand. */
  sky: { pastel: '#96BEF2', deep: '#5183C9', ink: '#3465A6' },
} as const;

/**
 * ── Why these values and not the softer originals ───────────────────────────
 *
 * Every hue above was rotated up in **chroma by ×1.25 while its relative
 * luminance was held constant**. That second half is the whole trick: the
 * contrast ratios `contrast.test.ts` enforces are a function of luminance
 * alone, so holding it means a hue can be made materially more vivid without
 * moving a single ratio — pastels still clear 4.5:1 on plum and still sit
 * *under* 4.5:1 on cream, inks still carry white, deeps still clear 3:1.
 *
 * The reason for the change is that four reference kits, side by side, all
 * read more alive than this palette did. The diagnosis was not "the hues are
 * wrong" — the garden loop is right — but that they were desaturated to a
 * point where rose read dusty and gold read mustard against a warm canvas. The
 * fix is chroma, not lightness: making them *brighter* would have cost the
 * contrast guarantees and washed the pastels out on cream.
 *
 * ×1.35 was tried and rejected on sight — sage went acid and gold went neon,
 * and "never yellow-neon" is a rule two lines up from here.
 */

export type BloomHue = keyof typeof BLOOM;

/** Cream and blush — the surfaces the whole palette is tuned against. */
export const PAPER = {
  /** Warm White — the top of the canvas. */
  warmWhite: '#FEF6F3',
  /** Cream — card surface. Barely warmer than white, never grey. */
  cream: '#FFFDFB',
  /** Blush — the bottom of the canvas, where the gradient lands. */
  blush: '#F8E8EC',
  /** Petal — the deepest light tint, for recessed wells. */
  petal: '#F7E9EC',
  /** Plum Ink — the dark canvas. Warm, never neutral charcoal. */
  plumInk: '#120E14',
  /** Plum Card — a card on plum ink. */
  plumCard: '#1C161F',
  /** Plum Raised — a card on a card. */
  plumRaised: '#251E29',
} as const;

/**
 * The **lit lip** of each hue — one step lighter than its pastel.
 *
 * Only three hues need one, and only as the opening stop of a gradient: a ramp
 * that starts at the pastel and ends at the deep has no highlight, so it reads
 * as a flat colour that happens to get darker. These are what make a petal ramp
 * look lit from somewhere.
 *
 * Gold, sage and peach have their own entries because their pastels are already
 * mid-luminance; rose and lavender borrow `blossom.pastel` and `lilac.pastel`
 * respectively, which is what those two hues exist for. Saturated ×1.25 with
 * luminance held, exactly like `BLOOM`.
 */
export const TINT = {
  gold: '#FFD770',
  sage: '#93E0B3',
  peach: '#FFD5B3',
} as const;

// ───────────────────────────────────────────────────────────────────────────
// Flattened view — every screen already imports COLORS, so the names stay.
// ───────────────────────────────────────────────────────────────────────────

export const COLORS = {
  /**
   * Rose. Decorative fills that carry no text — rings, petals, dots, meters.
   * White on this is 2.9:1, so a filled control uses `primaryDark` instead.
   */
  primary: BLOOM.rose.pastel,
  primaryLight: BLOOM.blossom.pastel,
  /** Rose ink. The accessible workhorse: 5.6:1 on cream, and white sits on it. */
  primaryDark: BLOOM.rose.ink,
  /** Rose at 3:1 — strokes and dots on a light card. */
  primaryDeep: BLOOM.rose.deep,
  primarySoft: 'rgba(242,145,177,0.14)',
  /** The palest rose wash, for tinted tiles under a rose glyph. */
  primaryTint: 'rgba(242,145,177,0.16)',

  secondary: BLOOM.lavender.pastel,
  /** Lavender. */
  accent: BLOOM.lavender.pastel,
  accentLight: BLOOM.lilac.pastel,
  accentDark: BLOOM.lavender.ink,
  accentDeep: BLOOM.lavender.deep,
  accentSoft: 'rgba(191,160,238,0.16)',

  /** Soft Coral. */
  coral: BLOOM.coral.pastel,
  coralDark: BLOOM.coral.ink,
  /** Muted Gold — achievements, premium, ovulation. */
  gold: BLOOM.gold.pastel,
  goldDark: BLOOM.gold.ink,
  /** Peach. */
  peach: BLOOM.peach.pastel,
  peachDark: BLOOM.peach.ink,

  // Cycle phases — the garden year. Pastels are tuned for DARK surfaces and
  // for tinted fills; on cream they reach only ~1.6–2.2:1, so anything drawn
  // on a light surface uses PHASE_DEEP (see usePhaseColor). Follicular is sage
  // rather than peach because peach and gold measured 0.7 dE apart under
  // deuteranopia — the same colour. See the note at the top of this file.
  menstrual: BLOOM.rose.pastel,
  follicular: BLOOM.sage.pastel,
  ovulation: BLOOM.gold.pastel,
  luteal: BLOOM.lavender.pastel,

  background: PAPER.warmWhite,
  backgroundDark: PAPER.blush,
  surface: PAPER.cream,
  surfaceDark: PAPER.petal,

  /** Warm near-black. Pure #000 on a blush canvas reads as a hole punched in it. */
  text: '#241A20',
  textSecondary: '#6E5F67',
  textTertiary: '#9A8A92',

  /**
   * The one red in the app, and it stays reserved for destructive confirmation.
   * Saturated ×1.25 alongside the brand so it does not read as a *duller* red
   * than the rose sitting next to it — which is how a delete button stops
   * looking like a warning.
   */
  error: '#BC3254',
  /** Sage. */
  success: BLOOM.sage.pastel,
  successDark: BLOOM.sage.ink,
  /** Peach. */
  warning: BLOOM.peach.pastel,
  warningDark: BLOOM.peach.ink,
  info: BLOOM.sky.pastel,
  infoDark: BLOOM.sky.ink,

  divider: 'rgba(36,26,32,0.07)',
  border: 'rgba(36,26,32,0.08)',

  transparent: 'transparent',
  white: '#FFFFFF',
  black: '#000000',
};

/**
 * Pastel → its AA ink, for a glyph or label drawn on that pastel's own ~14%
 * tint. Every tinted icon tile in the app goes through `inkFor`.
 */
export const INK: Record<string, string> = {
  [BLOOM.blossom.pastel]: BLOOM.blossom.ink,
  [BLOOM.rose.pastel]: BLOOM.rose.ink,
  [BLOOM.peach.pastel]: BLOOM.peach.ink,
  [BLOOM.coral.pastel]: BLOOM.coral.ink,
  [BLOOM.gold.pastel]: BLOOM.gold.ink,
  [BLOOM.lavender.pastel]: BLOOM.lavender.ink,
  [BLOOM.lilac.pastel]: BLOOM.lilac.ink,
  [BLOOM.sage.pastel]: BLOOM.sage.ink,
  [BLOOM.sky.pastel]: BLOOM.sky.ink,
};

export const inkFor = (color: string): string => INK[color] ?? color;

/**
 * Pastel → its 3:1 stroke value, for a ring or dot on a light card. Same idea
 * as `inkFor` but one step lighter — ink is for text, deep is for geometry.
 */
export const DEEP: Record<string, string> = {
  [BLOOM.blossom.pastel]: BLOOM.blossom.deep,
  [BLOOM.rose.pastel]: BLOOM.rose.deep,
  [BLOOM.peach.pastel]: BLOOM.peach.deep,
  [BLOOM.coral.pastel]: BLOOM.coral.deep,
  [BLOOM.gold.pastel]: BLOOM.gold.deep,
  [BLOOM.lavender.pastel]: BLOOM.lavender.deep,
  [BLOOM.lilac.pastel]: BLOOM.lilac.deep,
  [BLOOM.sage.pastel]: BLOOM.sage.deep,
  [BLOOM.sky.pastel]: BLOOM.sky.deep,
};

export const deepFor = (color: string): string => DEEP[color] ?? color;

/**
 * Hues that must **not** be painted as a wide wash in dark mode.
 *
 * A `Surface` tint is a lift *toward* a hue, but at ~10% over plum ink the
 * result is almost all card and only a trace of hue — and a hue whose blue
 * channel sits far below its green lands, by definition, on **brown**. Dark
 * yellow has its own name and that name is not "gold": the Home Insight card
 * washed in `gold.pastel` rendered as a milk-chocolate block on a plum canvas.
 *
 * No alpha fixes this, because the failure is the hue's *shape*, not its
 * strength — every value of a dark yellow is a brown. So these hues drop the
 * wash at night and keep their identity in the accent instead, where a small
 * glyph drawn at full luminance still reads unmistakably gold.
 *
 * Everything with blue >= green (rose, lavender, lilac, sage, sky) darkens to
 * plum or violet, has no dark-name to collapse into, and passes through.
 */
export const NO_NIGHT_WASH: ReadonlySet<string> = new Set<string>([
  BLOOM.gold.pastel,
  BLOOM.peach.pastel,
]);

/** The wash a `Surface` should actually paint for `tint`, given the theme. */
export const washFor = (color: string | undefined, isDark: boolean): string | undefined =>
  color && isDark && NO_NIGHT_WASH.has(color) ? undefined : color;

// ───────────────────────────────────────────────────────────────────────────
// Gradients
// ───────────────────────────────────────────────────────────────────────────

/**
 * Two-stop ramps for filled surfaces. Tonal — one hue, two values — so a
 * gradient reads as a *lit object* rather than as a rainbow. The moment a
 * gradient crosses more than ~40° of hue it stops looking soft and starts
 * looking like a 2014 app icon.
 */
export const GRADIENT = {
  /** The signature. Blossom falling to Rose — the brand mark, the FAB, splash. */
  bloom: [BLOOM.blossom.pastel, BLOOM.rose.pastel],
  /** Filled CTA. Deep enough that white labels clear AA across the whole ramp. */
  bloomInk: [BLOOM.rose.deep, BLOOM.rose.ink],
  primary: [BLOOM.blossom.pastel, BLOOM.rose.pastel],
  /** Ovulation / fertility / achievement. */
  golden: [TINT.gold, BLOOM.gold.pastel],
  fertility: [BLOOM.lilac.pastel, BLOOM.lavender.pastel],
  /** Self-Care, meditation, Reset. */
  calm: [BLOOM.lilac.pastel, BLOOM.lavender.pastel],
  /** Growth, streaks, the garden. */
  wellness: [TINT.sage, BLOOM.sage.pastel],

  // ── Hero ramps ──────────────────────────────────────────────────────────
  //
  // The reference kits all lead a screen with one saturated gradient card and
  // keep every other surface flat. That contrast is the point: a gradient is
  // an *attention* device, so the budget is **one per screen**, the same rule
  // `Surface` already applies to `hero`. Two gradient cards on a page and
  // neither is the hero.
  //
  // **These carry white text, so every stop is drawn from `ink`/`deep`, never
  // `pastel`** — and only from stops that clear 4.5:1 against #FFF with room
  // to spare. `HERO_RAMPS` below is the enforcement, because the obvious
  // mistake here is reaching for the prettier `deep` value: `coral.deep` is a
  // lovely warm orange and lands at 3.99:1, which is a caption nobody can read
  // on the one card the screen is built around.
  /**
   * Period day. Amber falling into rose — the reference kits' warm hero.
   *
   * The opening stop is not a `BLOOM` value, and that is deliberate. Written as
   * `coral.ink → rose.ink` it measured fine and *looked* like flat brick: both
   * stops sat at ~5.9:1, so the ramp had almost no luminance travel and read as
   * one muddy colour with a hue wobble in it. A gradient needs the two ends to
   * differ in value, not only in hue.
   *
   * `#AC5200` is the most saturated true orange (hue 29°) that still clears AA
   * against white — found by sweeping the space rather than by nudging a
   * swatch, because everything warmer than this fails the small eyebrow label
   * sitting on top of it. Paired with rose.ink it travels 5.30:1 → 5.91:1 in
   * value and 29° → 340° in hue, which is the sunset the kits are reaching for.
   */
  ember: ['#AC5200', BLOOM.rose.ink],
  /** Prediction and countdown cards. The signature ramp at label strength. */
  heroBloom: [BLOOM.rose.deep, BLOOM.rose.ink],
  sunset: [TINT.peach, BLOOM.peach.pastel],
  /** Cards that need to glow without shouting — 8% over whatever is beneath. */
  veil: ['rgba(255,255,255,0.70)', 'rgba(255,255,255,0.40)'],
  veilDark: ['rgba(255,255,255,0.09)', 'rgba(255,255,255,0.03)'],
};

/**
 * The ramps that are allowed to sit under white text.
 *
 * Named here so `contrast.test.ts` can audit them as a set. A gradient is the
 * one surface where a contrast bug hides easily: the eye checks the stop it
 * lands on, and the *other* end of the ramp — often the lighter one at the top
 * of the card, exactly where the eyebrow label sits — never gets looked at.
 */
export const HERO_RAMPS = ['ember', 'heroBloom', 'bloomInk'] as const;

/**
 * Per-phase ramps used by the Bloom Ring sweep and phase headers. Three values
 * of one hue: light lip, body, shadow — the lighting model of a real petal.
 */
export const PHASE_GRADIENTS: Record<string, string[]> = {
  Menstrual: [BLOOM.blossom.pastel, BLOOM.rose.pastel, BLOOM.rose.deep],
  Follicular: [TINT.sage, BLOOM.sage.pastel, BLOOM.sage.deep],
  Ovulation: [TINT.gold, BLOOM.gold.pastel, BLOOM.gold.deep],
  Luteal: [BLOOM.lilac.pastel, BLOOM.lavender.pastel, BLOOM.lavender.deep],
};

/**
 * Phase hues at ≥3:1 on cream — the only phase values allowed to draw a dot,
 * ring, stroke or legend swatch in light mode.
 *
 * **Derived from `BLOOM`, never re-typed.** These four maps used to carry
 * literal hexes copied from the hues above, which is precisely how a phase
 * ends up disagreeing with itself: the app has already shipped a bug where
 * follicular moved peach → sage and a module that had its own copy of the old
 * value kept painting peach. A copied colour is a colour that will eventually
 * be stale, so the copy is gone.
 */
export const PHASE_DEEP: Record<string, string> = {
  menstrual: BLOOM.rose.deep,
  follicular: BLOOM.sage.deep,
  ovulation: BLOOM.gold.deep,
  luteal: BLOOM.lavender.deep,
};

/**
 * Phase hues at ≥4.5:1 for white text — the only ones allowed under a white
 * label (selected calendar day, filled phase chip).
 */
export const PHASE_INK: Record<string, string> = {
  menstrual: BLOOM.rose.ink,
  follicular: BLOOM.sage.ink,
  ovulation: BLOOM.gold.ink,
  luteal: BLOOM.lavender.ink,
};

/**
 * ── The accessibility backbone ───────────────────────────────────────
 *
 * Phase identity as a **silhouette**. Rendered by `components/PhaseMark`.
 *
 * This exists because measurement said colour cannot do the job (see the note
 * at the top of this file): four soft hues are indistinguishable to a deutan
 * reader no matter how they are chosen. Rather than accept that a colour-blind
 * user reads a worse app, phase is carried by four shapes that survive *any*
 * vision, greyscale printing, and a 10px calendar dot:
 *
 *     drop   menstrual    a shed petal / a drop
 *     leaf   follicular   first growth
 *     sun    ovulation    the light peaking
 *     moon   luteal       folding into dusk
 *
 * Colour then *agrees* with the shape rather than carrying it alone. Anywhere
 * a phase appears — ring, calendar, legend, chart, chip — the mark comes from
 * here.
 */
export const PHASE_GLYPH = {
  menstrual: 'drop',
  follicular: 'leaf',
  ovulation: 'sun',
  luteal: 'moon',
} as const;

export type PhaseGlyph = (typeof PHASE_GLYPH)[keyof typeof PHASE_GLYPH];

/**
 * Ambient canvas fallback. The live values come from `theme/atmosphere.ts`,
 * which grades these by phase and hour; this is the resting state.
 */
export const AURORA = {
  backdrop: [PAPER.warmWhite, '#FEF6F4', '#FDF2F2', PAPER.blush],
  orbs: ['rgba(231,115,151,0.13)', 'rgba(188,163,222,0.11)', 'rgba(247,181,142,0.09)'],
};

/**
 * Glass.
 *
 * ── Why this app can actually use it, when most cannot ────────────────────
 *
 * Glassmorphism fails almost everywhere it is applied, for one reason: a blur
 * needs something worth blurring. Over a flat fill it produces a slightly
 * milky rectangle — the effect costs a GPU pass and returns a colour you could
 * have written as a hex. Mensia is the exception, because `Screen` renders a
 * live `<Atmosphere/>` behind everything: a graded wash, three drifting
 * radial-gradient orbs and three parallax petal layers. There is real,
 * *moving* structure back there for a panel to refract, so glass here reads as
 * a material rather than as an opacity value.
 *
 * ── The four parts, and why all four are needed ───────────────────────────
 *
 * The recipe was previously only the first two, which is why glass surfaces
 * read as "translucent card" rather than as glass:
 *
 *   1. **Backdrop blur** — `intensity`.
 *   2. **A tinted fill** — carries the theme and, more importantly, keeps text
 *      legible. This is the part that must not be pushed too far for looks:
 *      the blurred backdrop is *unknown content*, so contrast cannot be
 *      guaranteed against it. The fill is what the text actually sits on.
 *   3. **A specular top edge** — light catching the lip of the pane. Without
 *      it a glass panel has no thickness.
 *   4. **A hairline edge** — the one place in this design system a border is
 *      correct. The no-borders rule exists because an outline around a *paper*
 *      card reads as a sticker; a pane of glass genuinely has an edge, and
 *      omitting it is what makes a blurred rectangle look like a bug.
 *
 * Still used sparingly. Every instance is a blur pass, and glass over nothing
 * is still decoration pretending to be depth.
 */
export const GLASS = {
  /**
   * 0.62, down from 0.72. The atmosphere behind is what makes this read as
   * glass, and at 0.72 almost none of it came through. Not lower: below ~0.55
   * the drifting orbs start moving *behind live text*, which is a legibility
   * problem dressed up as an effect.
   */
  tint: 'rgba(255,253,251,0.62)',
  tintStrong: 'rgba(255,253,251,0.88)',
  tintDark: 'rgba(28,22,31,0.58)',
  tintDarkStrong: 'rgba(28,22,31,0.88)',
  /** The pane's edge. Deliberately a real border — see note 4 above. */
  border: 'rgba(120,70,90,0.10)',
  borderDark: 'rgba(255,255,255,0.14)',
  /**
   * Specular lip along the top edge, drawn as a gradient that falls to zero.
   *
   * 0.22, down from 0.75. At the higher value the gradient's first row is
   * effectively opaque white, so instead of light *catching* the edge it drew a
   * hard white line across the top of the pane — the eye reads that as a
   * misplaced divider, not as a material. A specular edge has to be barely
   * there; if you can see where it starts, it is too strong.
   */
  highlight: 'rgba(255,255,255,0.22)',
  highlightDark: 'rgba(255,255,255,0.09)',
  /** 36, up from 28 — enough that the orbs read as *bokeh* rather than shapes. */
  intensity: 36,
};

// ───────────────────────────────────────────────────────────────────────────
// Legacy scales — superseded by theme/tokens.ts. Kept so nothing breaks.
// ───────────────────────────────────────────────────────────────────────────

export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const BORDER_RADIUS = { xs: 6, sm: 10, md: 14, lg: 20, xl: 26, full: 999 };

export const SHADOWS = {
  sm: {
    shadowColor: '#7A4356',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  md: {
    shadowColor: '#7A4356',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  lg: {
    shadowColor: '#7A4356',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.13,
    shadowRadius: 36,
    elevation: 10,
  },
};

export const TYPOGRAPHY = {
  h1: { fontSize: 34, fontWeight: '700' as const, lineHeight: 41 },
  h2: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  h3: { fontSize: 24, fontWeight: '600' as const, lineHeight: 30 },
  h4: { fontSize: 20, fontWeight: '600' as const, lineHeight: 26 },
  body1: { fontSize: 17, fontWeight: '400' as const, lineHeight: 26 },
  body2: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  button: { fontSize: 16, fontWeight: '600' as const, lineHeight: 21 },
};

// ───────────────────────────────────────────────────────────────────────────
// Cycle content
// ───────────────────────────────────────────────────────────────────────────

/**
 * Per-phase metadata: colour, copy, expected symptoms. The day ranges here are
 * legacy and unused — real boundaries come from cycleCalculations.getCyclePhase().
 *
 * Copy rule: Mensia speaks like a kind friend who happens to know biology. It
 * never diagnoses, never instructs, and never uses the word "should".
 */
export const CYCLE_PHASES = {
  menstrual: {
    name: 'Menstrual',
    days: { start: 1, end: 5 },
    color: COLORS.menstrual,
    /** One-line season name shown under the Bloom Ring. */
    season: 'Letting go',
    description: 'A time to slow down and be gentle with yourself.',
    symptoms: ['Cramps', 'Fatigue', 'Mood changes'],
    recommendations: ['Rest', 'Warm compress', 'Light movement'],
  },
  follicular: {
    name: 'Follicular',
    days: { start: 6, end: 14 },
    color: COLORS.follicular,
    season: 'Budding',
    description: 'Energy is building. A good week to begin things.',
    symptoms: ['Energy boost', 'Confidence', 'Creativity'],
    recommendations: ['Start something', 'Move your body', 'See people'],
  },
  ovulation: {
    name: 'Ovulation',
    days: { start: 15, end: 17 },
    color: COLORS.ovulation,
    season: 'In full bloom',
    description: 'Peak energy and fertility. You may feel your most social.',
    symptoms: ['High energy', 'Increased libido', 'Confidence'],
    recommendations: ['Say the hard thing', 'Gather', 'Make plans'],
  },
  luteal: {
    name: 'Luteal',
    days: { start: 18, end: 28 },
    color: COLORS.luteal,
    season: 'Winding down',
    description: 'Winding down. Rest is productive too.',
    symptoms: ['Fatigue', 'Mood shifts', 'Cravings'],
    recommendations: ['Self-care', 'Journal', 'Gentle movement'],
  },
};

/**
 * Symptoms. Every entry carries a stroke `Icon` name and a brand hue, because
 * the old emoji map couldn't inherit colour, couldn't match stroke weight and
 * rendered differently on every platform. `group` drives the section headers
 * in the Symptom Logger so the sheet reads as four small decisions rather than
 * one wall of ten chips.
 */
export const SYMPTOMS = {
  cramps: { label: 'Cramps', icon: 'spark', hue: 'rose', group: 'Body' },
  headache: { label: 'Headache', icon: 'headache', hue: 'coral', group: 'Body' },
  backpain: { label: 'Back pain', icon: 'back', hue: 'coral', group: 'Body' },
  bloating: { label: 'Bloating', icon: 'bloat', hue: 'peach', group: 'Body' },
  nausea: { label: 'Nausea', icon: 'wave', hue: 'sage', group: 'Body' },
  acne: { label: 'Acne', icon: 'acne', hue: 'blossom', group: 'Skin' },
  fatigue: { label: 'Fatigue', icon: 'moon', hue: 'lavender', group: 'Energy' },
  cravings: { label: 'Cravings', icon: 'cherry', hue: 'gold', group: 'Energy' },
  anxiety: { label: 'Anxiety', icon: 'wind', hue: 'lavender', group: 'Feelings' },
  mood_swings: { label: 'Mood swings', icon: 'petal', hue: 'lilac', group: 'Feelings' },
} as const;

/** Section order for the Symptom Logger. */
export const SYMPTOM_GROUPS = ['Body', 'Skin', 'Energy', 'Feelings'] as const;

/**
 * The display label for a phase key.
 *
 * `getCyclePhase()` returns `name` as the lowercase *key* (`'menstrual'`) —
 * deliberately, because almost every caller feeds it straight into
 * `phaseColor`, `phaseInk`, `PhaseMark` or `getPhaseRecommendations`, all of
 * which want a key. The trap is the one caller in a hundred that prints it, and
 * AI Insights was doing exactly that: "menstrual phase guidance", uncapitalised,
 * in a Playfair headline.
 *
 * So the label lives here, next to the names it reads, rather than as a
 * `titleCase()` helper redefined per screen — capitalising a key happens to
 * work for these four words and would silently produce the wrong thing the day
 * a phase needs a label that is not just its key with a capital letter.
 */
export const phaseLabel = (key?: string | null): string =>
  (key && CYCLE_PHASES[key as keyof typeof CYCLE_PHASES]?.name) || '—';

/**
 * Flow. Drawn as one, two or three petals rather than coloured dots — a count
 * is readable without colour, which is the colour-blind requirement met by
 * construction rather than by a legend.
 */
export const FLOW_INTENSITY = {
  light: { label: 'Light', petals: 1, hue: 'blossom' },
  medium: { label: 'Medium', petals: 2, hue: 'rose' },
  heavy: { label: 'Heavy', petals: 3, hue: 'rose' },
} as const;

/**
 * Moods. Nine feelings, each with its own aura hue — the Mood Tracker tints
 * the whole card to the chosen feeling, so choosing a mood changes the room
 * rather than ticking a box.
 */
export const MOODS = [
  { key: 'happy', label: 'Happy', hue: 'gold', value: 5 },
  { key: 'loved', label: 'Loved', hue: 'blossom', value: 5 },
  { key: 'excited', label: 'Excited', hue: 'coral', value: 5 },
  { key: 'calm', label: 'Calm', hue: 'sage', value: 4 },
  { key: 'relaxed', label: 'Relaxed', hue: 'lilac', value: 4 },
  { key: 'tired', label: 'Tired', hue: 'lavender', value: 3 },
  { key: 'anxious', label: 'Anxious', hue: 'sky', value: 2 },
  { key: 'sad', label: 'Sad', hue: 'sky', value: 2 },
  { key: 'angry', label: 'Angry', hue: 'coral', value: 1 },
] as const;

export type MoodKey = (typeof MOODS)[number]['key'];

export const ONBOARDING_STEPS = [
  'Welcome',
  'Your health',
  'Your cycle',
  'Your body',
  'Mood & symptoms',
  'Privacy',
  'A moment for you',
];

export const NOTIFICATION_TYPES = {
  periodReminder: 'Period Starting Soon',
  ovulationReminder: 'Ovulation Window',
  healthTip: 'Wellness Tip',
  symptomCheck: 'Daily Check-in',
  aiInsight: 'Personalized Insight',
};

/** The one-line promise. Splash, onboarding, store listing. */
export const TAGLINE = 'Gentle care for every cycle.';
export const APP_NAME = 'Mensia';

/**
 * Where the rating sheet sends people.
 *
 * `STORE_URL` uses the `market://` scheme rather than an https play.google.com
 * link: it opens the Play app directly instead of bouncing through a browser,
 * which is the difference between a two-tap review and a five-tap one. It
 * resolves from the package id, so it is correct before the listing is even
 * live — on a device with no Play Store it simply fails to open, which the
 * sheet already tolerates. Add an iOS `itms-apps://` equivalent when there is
 * an App Store id to point at.
 *
 * `FEEDBACK_URL` is a mailto on purpose. It needs no backend, which keeps the
 * local-only promise intact — a hosted feedback form would be the one place
 * this app phones home, and it would be doing so to collect a complaint about
 * privacy-respecting software. The subject line is pre-filled so replies are
 * filterable without asking the user to categorise anything.
 */
export const STORE_URL = 'market://details?id=com.mensia.app';
export const FEEDBACK_URL =
  'mailto:singh.divyanshu1121@gmail.com?subject=Mensia%20feedback';

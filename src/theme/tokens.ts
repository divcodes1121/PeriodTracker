import { Platform, TextStyle, ViewStyle } from 'react-native';
import { fontScale, scale } from '../utils/responsive';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * MENSIA — Design tokens. The single source of truth for the language.
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Five principles, all of them encoded here rather than described in a wiki:
 *
 * 1. **Space is the material.** The scale is 4-based and deliberately generous.
 *    When unsure, take the larger step. Nothing in Mensia is ever cramped.
 *
 * 2. **Corners are soft everywhere.** Radii run one to two steps rounder than
 *    a system-default app. A 28pt radius on a 200pt card is the single cheapest
 *    thing that makes an interface feel kind.
 *
 * 3. **Depth is warm light, never a line.** Shadows are rose-tinted, wide and
 *    faint — light falling on paper. A neutral black shadow under a pastel card
 *    reads as grey sludge, which is why `shadowColor` is a plum here.
 *
 * 4. **Type carries hierarchy, colour does not.** Size + weight + optical
 *    tracking. A heading is never "the pink one".
 *
 * 5. **Motion settles, it never bounces.** Springs are damped. The one place
 *    overshoot is allowed is `springBloom`, reserved for things that literally
 *    bloom — petals opening, a mood face popping, a chip filling.
 */

// ───────────────────────────────────────────────────────────────────────────
// Type faces
// ───────────────────────────────────────────────────────────────────────────

/**
 * ── Type faces — Playfair Display + Poppins, bundled ─────────────────────────
 *
 * These ship with the app via `@expo-google-fonts/*` rather than resolving to
 * whatever the OS happens to own. That closes a real gap: `FONT_DISPLAY` used
 * to name SF Pro Rounded, which exists **on iOS only** — Android and web fell
 * back to a plain system sans, so the brand's display voice simply did not
 * exist on two of three platforms. Both families are SIL OFL, so bundling is
 * free in every sense.
 *
 * **The trap: a bundled font does NOT respond to `fontWeight`.** Each weight is
 * a separately-named family (`Poppins_600SemiBold`), and asking for
 * `fontFamily: 'Poppins_400Regular'` + `fontWeight: '700'` gets you, depending
 * on platform, either the regular face unchanged or a synthesised fake-bold
 * that ruins the letterforms. So **every entry in `TYPE` names its exact face
 * and never sets `fontWeight`** — the weight *is* the family. Adding a weight
 * to the scale means adding it to `FONTS` and to the `useFonts` call in
 * `App.tsx`, in that order.
 *
 * Playfair is a high-contrast transitional serif: editorial and grown-up where
 * the old rounded direction was soft. It carries display sizes only. Poppins is
 * geometric, even-coloured and very legible small, so it takes everything from
 * `headline` down — a display serif at 13pt loses far more legibility than it
 * buys personality.
 */

/** Web keeps a fallback chain so a failed fetch degrades instead of breaking. */
const WEB_SANS = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const WEB_SERIF = 'Georgia, "Times New Roman", serif';

const face = (family: string, webFallback: string) =>
  Platform.select({ default: family, web: `${family}, ${webFallback}` }) as string;

/**
 * Every face the app is allowed to use. The keys are *roles*, not weights, so
 * a screen never reasons about numbers.
 */
export const FONTS = {
  /** Playfair 600 — display sizes that sit inside a card. */
  displaySemi: face('PlayfairDisplay_600SemiBold', WEB_SERIF),
  /** Playfair 700 — hero numerals and screen titles. */
  displayBold: face('PlayfairDisplay_700Bold', WEB_SERIF),
  regular: face('Poppins_400Regular', WEB_SANS),
  medium: face('Poppins_500Medium', WEB_SANS),
  semibold: face('Poppins_600SemiBold', WEB_SANS),
  bold: face('Poppins_700Bold', WEB_SANS),
} as const;

/**
 * The asset map handed to `useFonts`. Lives here rather than in `App.tsx` so
 * the list of bundled faces and the list of *usable* faces cannot drift apart.
 */
export const FONT_ASSETS = {
  PlayfairDisplay_600SemiBold: require('@expo-google-fonts/playfair-display/600SemiBold/PlayfairDisplay_600SemiBold.ttf'),
  PlayfairDisplay_700Bold: require('@expo-google-fonts/playfair-display/700Bold/PlayfairDisplay_700Bold.ttf'),
  Poppins_400Regular: require('@expo-google-fonts/poppins/400Regular/Poppins_400Regular.ttf'),
  Poppins_500Medium: require('@expo-google-fonts/poppins/500Medium/Poppins_500Medium.ttf'),
  Poppins_600SemiBold: require('@expo-google-fonts/poppins/600SemiBold/Poppins_600SemiBold.ttf'),
  Poppins_700Bold: require('@expo-google-fonts/poppins/700Bold/Poppins_700Bold.ttf'),
};

/** Body face. Kept as a name because `App.tsx` hands it to the nav theme. */
export const FONT = FONTS.regular;
/** Display face — the default weight of it, for anything reaching past TYPE. */
export const FONT_DISPLAY = FONTS.displayBold;

// ───────────────────────────────────────────────────────────────────────────
// Space
// ───────────────────────────────────────────────────────────────────────────

/**
 * 4-based spacing scale.
 *
 * The named steps above `xxl` are *composition* steps, not sizes: `h1`–`h4` are
 * the gaps that separate ideas from each other. Using `lg` where `h2` belongs
 * is how a page turns into an undifferentiated list — the failure this scale
 * exists to prevent.
 */
export const SPACE = {
  xxs: scale(2),
  xs: scale(4),
  sm: scale(8),
  md: scale(12),
  lg: scale(16),
  xl: scale(20),
  xxl: scale(24),
  /** Between related blocks. */
  h1: scale(32),
  /** Between clusters — the workhorse section break. */
  h2: scale(44),
  /** Between major regions of a long page. */
  h3: scale(56),
  /** Hero breathing room. */
  h4: scale(72),
  /** Gutter from the screen edge to content. Wide — the app has room. */
  gutter: scale(22),
  /** Reserved at the bottom of scrollviews so the tab bar never overlaps. */
  tabSafe: scale(124),
};

/**
 * Radii. Everything is rounder than a system default by design.
 *
 * `card` at 28 and `hero` at 34 are the two that carry the brand. Going below
 * ~20 on anything larger than a chip makes the surface read as a dialog.
 */
export const RADIUS = {
  xs: 10,
  sm: 14,
  md: 18,
  lg: 22,
  /** The default card. */
  card: 28,
  /** Hero surfaces and the Bloom Ring plate. */
  hero: 34,
  /** Bottom sheets — top corners only. */
  sheet: 32,
  pill: 999,
};

// ───────────────────────────────────────────────────────────────────────────
// Type scale
// ───────────────────────────────────────────────────────────────────────────

/**
 * Line heights run generous (~1.4–1.5 on body) because Mensia is read while
 * tired, in bed, one-handed. Tracking tightens as size grows, which is what
 * keeps a 40pt heading from looking like it has gaps in it.
 *
 * `display`–`title3` are Playfair; everything from `headline` down is Poppins.
 *
 * **No entry sets `fontWeight`** — see the FONTS note above. The face carries
 * the weight, and adding `fontWeight` on top would either do nothing or trigger
 * synthetic bolding.
 *
 * Tracking is looser than the old scale at display sizes. The previous values
 * were tuned for SF Pro Rounded, whose wide round bowls tolerate being pulled
 * together; Playfair already sets tight and has serifs that need somewhere to
 * land, so -1.4 on a 46pt line collided the numerals. Poppins is the opposite
 * problem — geometric and wide — so the small sizes keep their negative
 * tracking to stop body copy sprawling.
 */
export const TYPE = {
  /** Hero numerals — the cycle day, a big stat. Nothing else. */
  display: {
    fontFamily: FONTS.displayBold,
    fontSize: fontScale(46),
    lineHeight: fontScale(52),
    letterSpacing: -0.8,
  } as TextStyle,
  /** Screen titles. */
  title1: {
    fontFamily: FONTS.displayBold,
    fontSize: fontScale(33),
    lineHeight: fontScale(41),
    letterSpacing: -0.4,
  } as TextStyle,
  /** Section heroes, phase names. */
  title2: {
    fontFamily: FONTS.displayBold,
    fontSize: fontScale(27),
    lineHeight: fontScale(35),
    letterSpacing: -0.25,
  } as TextStyle,
  /** Card titles that need presence, the greeting. */
  title3: {
    fontFamily: FONTS.displaySemi,
    fontSize: fontScale(22),
    lineHeight: fontScale(30),
    letterSpacing: -0.15,
  } as TextStyle,
  /** Card headings and list rows. */
  headline: {
    fontFamily: FONTS.semibold,
    fontSize: fontScale(17),
    lineHeight: fontScale(23),
    letterSpacing: -0.2,
  } as TextStyle,
  body: {
    fontFamily: FONTS.regular,
    fontSize: fontScale(15),
    lineHeight: fontScale(24),
    letterSpacing: -0.1,
  } as TextStyle,
  callout: {
    fontFamily: FONTS.regular,
    fontSize: fontScale(14),
    lineHeight: fontScale(21),
    letterSpacing: -0.1,
  } as TextStyle,
  subhead: {
    fontFamily: FONTS.medium,
    fontSize: fontScale(13),
    lineHeight: fontScale(19),
    letterSpacing: 0,
  } as TextStyle,
  caption: {
    fontFamily: FONTS.regular,
    fontSize: fontScale(12),
    lineHeight: fontScale(18),
    letterSpacing: 0,
  } as TextStyle,
  /**
   * Eyebrow labels. Mensia uses *sentence case with open tracking* rather than
   * SCREAMING CAPS — all-caps is the single most institutional thing a soft app
   * can do, and it costs legibility at 11pt for nothing.
   */
  overline: {
    fontFamily: FONTS.bold,
    fontSize: fontScale(11),
    lineHeight: fontScale(15),
    letterSpacing: 0.5,
  } as TextStyle,
  button: {
    fontFamily: FONTS.semibold,
    fontSize: fontScale(15),
    lineHeight: fontScale(20),
    letterSpacing: -0.1,
  } as TextStyle,
};

/**
 * Tabular figures keep animated counters from jittering as digits change. RN
 * maps this to font-variant-numeric on web and the real OpenType feature on
 * native.
 */
export const TABULAR: TextStyle = { fontVariant: ['tabular-nums'] };

// ───────────────────────────────────────────────────────────────────────────
// Elevation
// ───────────────────────────────────────────────────────────────────────────

/**
 * Warm light, not black fog.
 *
 * `shadowColor` is a desaturated plum. Black shadow under a blush card turns
 * the halo grey and instantly cheapens the surface — the shadow has to belong
 * to the same world as the thing casting it.
 *
 * Offsets are large relative to opacity: wide and faint reads as *daylight in a
 * room*; tight and dark reads as a drop-shadow filter.
 */
const shadow = (y: number, blur: number, opacity: number, elevation: number): ViewStyle => ({
  shadowColor: '#7A4356',
  shadowOffset: { width: 0, height: y },
  shadowOpacity: opacity,
  shadowRadius: blur,
  elevation,
});

/**
 * Light-mode depth.
 *
 * **These were raised ~50% when the canvas gained chroma.** The original values
 * (0.06–0.17) were tuned against a canvas that was nearly white, where a 2%
 * luminance step between blush and cream plus a very faint halo was enough to
 * float a card. Raising chroma ×1.25 pushed the canvas further from the card in
 * *hue* but no further in *value*, and a faint warm shadow over a warmer
 * backdrop has almost nothing left to darken — so every card flattened into the
 * page at once. The screens did not get worse card by card; one global change
 * removed the separation from all of them, which is exactly how a UI ends up
 * reading as "weak" with no single component to blame.
 *
 * Opacity moved, radius and offset did not: wide-and-faint is still the look,
 * it just needed to be wide-and-*visible*. Going darker instead of wider is
 * what turns a soft surface into a drop-shadow filter.
 */
export const SHADOW = {
  /** Resting state for small controls, chips. */
  xs: shadow(2, 6, 0.09, 1),
  /** Default card. */
  sm: shadow(6, 18, 0.13, 3),
  /** Raised card, sheets, the FAB at rest. */
  md: shadow(12, 30, 0.17, 7),
  /** Hero surfaces, the FAB, floating actions. */
  lg: shadow(20, 48, 0.21, 14),
  /** The Bloom Ring plate only. */
  xl: shadow(28, 64, 0.25, 20),
  none: {} as ViewStyle,
};

/**
 * Height of the lit edge painted along the top of a raised surface.
 *
 * Light in this app falls from above, so the top edge of a card catches it. A
 * gradient from `cardRim` to transparent gives that edge without drawing a
 * *line* — which matters, because the palette's `cardBorder` is transparent by
 * design and an outlined pastel card reads as a sticker. A highlight says
 * "raised"; an outline says "cut out and pasted on".
 */
export const RIM_HEIGHT = 28;

/**
 * Dark mode needs deeper, tighter shadows or they vanish entirely — and it
 * needs a near-black colour, because a plum shadow on a plum canvas is
 * invisible.
 */
export const SHADOW_DARK = {
  xs: { ...shadow(2, 6, 0.34, 1), shadowColor: '#000' },
  sm: { ...shadow(6, 18, 0.42, 3), shadowColor: '#000' },
  md: { ...shadow(12, 30, 0.52, 7), shadowColor: '#000' },
  lg: { ...shadow(20, 48, 0.6, 14), shadowColor: '#000' },
  xl: { ...shadow(28, 64, 0.68, 20), shadowColor: '#000' },
  none: {} as ViewStyle,
};

// ───────────────────────────────────────────────────────────────────────────
// Text glow
// ───────────────────────────────────────────────────────────────────────────

/**
 * The halo behind a small heading. **The two themes need opposite treatments,
 * and using one for both is the whole trap here.**
 *
 * On plum ink a glow is literal: a warm near-white bloom spreads off the glyph,
 * the label gains apparent weight, and it lifts off the canvas. Do the same
 * thing on the light theme and *nothing happens* — a white halo on warm white
 * is invisible, so the label stays exactly as faint as it was while the code
 * looks like it did something.
 *
 * So light mode gets the inverse: a tight plum shadow, the same warm `#7A4356`
 * the card shadows use, which darkens the glyph's edge and separates it from
 * blush. Same intent — more presence — reached from the other side.
 *
 * Radii stay small. A wide blur on 12pt text smears the counters and *costs*
 * legibility, which would defeat the point; this is edge definition, not a
 * neon sign.
 */
export const GLOW = {
  light: {
    textShadowColor: 'rgba(122,67,86,0.22)',
    textShadowOffset: { width: 0, height: 0.5 },
    textShadowRadius: 2.5,
  } as TextStyle,
  dark: {
    textShadowColor: 'rgba(255,238,246,0.38)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  } as TextStyle,
};

// ───────────────────────────────────────────────────────────────────────────
// Motion
// ───────────────────────────────────────────────────────────────────────────

/**
 * Durations are short; the personality lives in the spring, not in long fades.
 *
 * The scale below is the whole motion vocabulary of the app. If a screen wants
 * a number that isn't here, the answer is almost always that it wants one of
 * these and hasn't decided which.
 */
export const MOTION = {
  /** Press feedback, selection ticks. Below this the eye reads it as instant. */
  instant: 120,
  /** Chips filling, toggles, small state changes. */
  fast: 220,
  /** The default: cards entering, sheets, cross-fades. */
  base: 340,
  /** Big transitions — phase change, environment cross-fade. */
  slow: 520,
  /** A bloom opening. Slow enough to watch, short enough not to block. */
  bloom: 900,
  /** Ambient/looping motion — breathing glows, ring sweeps, drifting petals. */
  ambient: 4200,
  /** Delay between sibling cards revealing. Reveal multiplies by its index. */
  stagger: 70,

  /** Settled, never bouncy. The default for anything that moves. */
  spring: { damping: 18, stiffness: 180, mass: 0.9 },
  /** Slow and heavy — sheets, large surfaces. */
  springSoft: { damping: 22, stiffness: 120, mass: 1 },
  /** Quick and tight — press states, marker dots. */
  springSnap: { damping: 15, stiffness: 260, mass: 0.7 },
  /**
   * The one spring allowed to overshoot. Reserved for things that literally
   * bloom: petals opening, a mood face landing, a chip filling, confetti. Used
   * anywhere else it turns the app into a toy.
   */
  springBloom: { damping: 11, stiffness: 150, mass: 0.8 },
};

/**
 * Breathing rhythm shared by the ambient glow, the Bloom Ring halo and the
 * breathing exercise, so the whole app inhales together rather than each
 * component picking its own tempo. 4s in, 6s out — a real calming ratio,
 * borrowed from box breathing.
 */
export const BREATH = { inSec: 4, outSec: 6 };

// ───────────────────────────────────────────────────────────────────────────
// Touch
// ───────────────────────────────────────────────────────────────────────────

export const HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };
/** Apple HIG minimum. Mensia's own floor is higher — see MIN_TAP_COMFORT. */
export const MIN_TAP = 44;
/**
 * The size Mensia actually uses for anything a user taps while tired,
 * one-handed, in low light. Chips, mood faces and quick actions all sit here.
 */
export const MIN_TAP_COMFORT = 56;

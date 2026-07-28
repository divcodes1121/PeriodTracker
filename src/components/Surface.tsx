import { ReactNode, useMemo, useState } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, Pressable, LayoutChangeEvent } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/useTheme';
import { useScrollY } from './ScrollContext';
import { RADIUS, RIM_HEIGHT, SHADOW, SHADOW_DARK, SPACE, MOTION } from '../theme/tokens';
import { GLASS, washFor } from '../constants';

type Elevation = 'flat' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * The depth tiers.
 *
 * A variant is a **decision about importance**, and the geometry follows from
 * it. Before variants existed every card in the app was the same object —
 * one radius, one shadow, one padding — which made visual hierarchy
 * structurally impossible no matter how carefully the content was written. You
 * cannot write your way out of five identical rectangles.
 *
 * Budget per screen: **at most one `hero`**. If a page seems to need two, it is
 * really two pages, or one of them is a `card`.
 */
export type SurfaceVariant =
  /** The one thing on the page that matters most. Widest radius, deepest lift. */
  | 'hero'
  /** Standard content card. The workhorse. */
  | 'card'
  /**
   * Secondary. Translucent, no shadow — the live atmosphere reads through it,
   * so supporting content recedes *into* the canvas instead of competing with
   * the cards above it.
   */
  | 'quiet'
  /**
   * Real frosted glass. Only for surfaces content genuinely passes **behind** —
   * sheet headers, floating chrome, the escape-player dock. Glass on a static
   * card is decoration cosplaying as depth, and it costs a blur pass.
   */
  | 'glass'
  /** Recessed well, for grouped rows and nested content. */
  | 'inset';

interface SurfaceProps {
  children: ReactNode;
  variant?: SurfaceVariant;
  /** Overrides the variant's shadow. Rarely needed. */
  elevation?: Elevation;
  /** Set false to control padding yourself. */
  padded?: boolean;
  /** @deprecated Use variant="inset". Kept so existing screens keep compiling. */
  inset?: boolean;
  /**
   * A brand hue this card is "about". Paints a very faint wash of it behind the
   * content so a Self-Care card feels lavender and a fertility card feels gold,
   * without either of them shouting. Pass a pastel; the wash is ~7%.
   */
  tint?: string;
  /**
   * Opt into scroll-reactive parallax: the card rises and settles slightly as
   * it crosses the viewport. One animated node per card, worklet-driven, zero
   * re-renders. Opt-in rather than default so a long list doesn't quietly
   * allocate twenty of them.
   */
  lift?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

const GEOMETRY: Record<SurfaceVariant, { radius: number; pad: number; elevation: Elevation }> = {
  hero: { radius: RADIUS.hero, pad: SPACE.xxl, elevation: 'lg' },
  card: { radius: RADIUS.card, pad: SPACE.xl, elevation: 'sm' },
  quiet: { radius: RADIUS.card, pad: SPACE.xl, elevation: 'flat' },
  glass: { radius: RADIUS.card, pad: SPACE.xl, elevation: 'md' },
  inset: { radius: RADIUS.lg, pad: SPACE.lg, elevation: 'flat' },
};

/**
 * The default surface of the design language: a card that separates from the
 * live canvas by **a small luminance step and a wide warm shadow — never a
 * border**.
 *
 * That is only possible because Mensia's canvas is warm white falling to
 * blush while the card is cream. Cards had to grow hairline outlines the last
 * time the canvas went pure white, and an outlined pastel card reads as a
 * sticker rather than a surface. If borders ever look necessary again, the bug
 * is in the palette, not here.
 *
 * With `onPress` the whole card becomes a spring-pressed haptic button with a
 * proper accessibility role.
 */
const Surface = ({
  children,
  variant,
  elevation,
  padded = true,
  inset = false,
  tint,
  lift = false,
  onPress,
  style,
  accessibilityLabel,
  accessibilityHint,
}: SurfaceProps) => {
  const { colors: c, isDark } = useTheme();
  const shadows = isDark ? SHADOW_DARK : SHADOW;
  const press = useSharedValue(0);
  const scrollY = useScrollY();
  const [top, setTop] = useState<number | null>(null);

  // `inset` predates variants; honour it so untouched screens keep working.
  const v: SurfaceVariant = variant ?? (inset ? 'inset' : 'card');
  // Warm yellows darken to brown, so they don't wash at night — see NO_NIGHT_WASH.
  const wash = washFor(tint, isDark);
  const g = GEOMETRY[v];
  const shadowKey = elevation ?? g.elevation;

  const base = useMemo<ViewStyle>(() => {
    const background =
      v === 'inset'
        ? c.bgSecondary
        : v === 'quiet'
          ? c.cardQuiet
          : v === 'glass'
            ? 'transparent'
            : v === 'hero'
              ? c.cardElevated
              : c.card;
    return {
      backgroundColor: background,
      borderRadius: g.radius,
      padding: padded ? g.pad : 0,
      // Always clipped now: the rim gradient must follow the corner radius,
      // and it is painted on every raised variant.
      overflow: 'hidden',
      // The one place a border belongs. A pane of glass has a physical edge;
      // a paper card does not, which is what the no-borders rule is about.
      ...(v === 'glass'
        ? {
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: isDark ? GLASS.borderDark : GLASS.border,
          }
        : null),
      ...(shadowKey === 'flat' ? {} : shadows[shadowKey]),
    };
  }, [c, v, g, padded, shadowKey, shadows, wash, isDark]);

  const onLayout = lift
    ? (e: LayoutChangeEvent) => setTop(e.nativeEvent.layout.y)
    : undefined;

  const animated = useAnimatedStyle(() => {
    const scale = 1 - press.value * 0.014;
    if (!lift || !scrollY || top === null) {
      return { transform: [{ scale }] };
    }
    // Distance the card has travelled through the viewport, normalised. The
    // card sits 10px low as it enters and settles to 0 — a *rise*, not a tilt.
    // A rotateX here would read as a portfolio demo; a rise reads as weight.
    const d = scrollY.value - top;
    const rise = interpolate(d, [-520, -180], [10, 0], Extrapolation.CLAMP);
    return { transform: [{ scale }, { translateY: rise }] };
  });

  /**
   * The lit top edge.
   *
   * `cardRim` has been in the palette since it was written — "hairline
   * highlight along a card's lit edge" — and nothing ever rendered it. Wiring
   * it up is most of what separates a card from the canvas now that the canvas
   * carries real colour: shadow alone puts dark *under* the card, and a raised
   * object in daylight also catches light *on top*. Having only half of that is
   * why the surfaces read as printed on the page rather than lying on it.
   *
   * A gradient, not a 1px line. `overflow: hidden` already clips it to the
   * card's radius, so it follows the corner instead of poking out of it, and a
   * highlight that fades has no edge to read as an outline — which the palette
   * forbids and a test asserts.
   *
   * Skipped on `quiet`, whose whole job is to recede into the atmosphere.
   * **Not** skipped on glass: the specular lip is what gives a pane thickness,
   * and a blurred rectangle without one reads as a rendering artefact rather
   * than as a material.
   */
  const rim = v !== 'quiet';

  // Backdrops that live *behind* the children: the blur pass for glass, the
  // hue wash for tint, the rim for lit-edge depth. All absolute fills, so
  // padding still applies to content normally.
  const backdrop = (
    <>
      {v === 'glass' ? (
        <BlurView
          intensity={GLASS.intensity}
          tint={c.blurTint}
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: isDark ? GLASS.tintDark : GLASS.tint },
          ]}
        />
      ) : null}
      {wash ? (
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: wash, opacity: isDark ? 0.1 : 0.07 }]}
        />
      ) : null}
      {rim ? (
        <LinearGradient
          pointerEvents="none"
          colors={[
            v === 'glass' ? (isDark ? GLASS.highlightDark : GLASS.highlight) : c.cardRim,
            'transparent',
          ]}
          // Glass gets a tighter lip. On paper the highlight is light falling
          // across a broad surface; on glass it is a specular edge, and
          // spreading it over 28pt turns the pane milky at the top instead.
          style={[styles.rim, { height: v === 'glass' ? RIM_HEIGHT / 2.5 : RIM_HEIGHT }]}
        />
      ) : null}
    </>
  );

  /**
   * With `onPress`, the **flex keys only** are lifted to the Pressable wrapper.
   * Everything else in `style` stays on the inner view.
   *
   * Both halves of that were learned the hard way, one bug each:
   *
   * `flex` has to move **out**. A pressable Surface is wrapped in a Pressable,
   * so `flex: 1` applied to the inner view was being given to the child of an
   * element that had no flex itself; the Pressable sized to its content and the
   * card could not claim its share of a row. Home's two stat tiles sat squeezed
   * against the left with a third of the row empty — a wrapper bug that looked
   * like a tile-width bug.
   *
   * Everything else has to **stay in**. Moving the whole style out instead was
   * worse: `styles.card` on the Reset screen sets `height: 156` and its preview
   * art is absolutely positioned inside, so with the height on the Pressable the
   * inner view collapsed to nothing and all five escape cards vanished from the
   * screen. A fix that relocates properties wholesale will always break the
   * ones that were correct where they were.
   */
  const flat = StyleSheet.flatten(style) as ViewStyle | undefined;
  const outerLayout: ViewStyle | null =
    onPress && flat && (flat.flex !== undefined || flat.alignSelf !== undefined)
      ? { flex: flat.flex, alignSelf: flat.alignSelf }
      : null;

  const inner = (
    <Animated.View
      style={[base, lift || onPress ? animated : null, style]}
      onLayout={onLayout}
    >
      {backdrop}
      {children}
    </Animated.View>
  );

  if (!onPress) return inner;

  return (
    <Pressable
      style={outerLayout}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      onPressIn={() => {
        press.value = withSpring(1, MOTION.springSnap);
        Haptics.selectionAsync().catch(() => {});
      }}
      onPressOut={() => {
        press.value = withSpring(0, MOTION.spring);
      }}
      onPress={onPress}
    >
      {inner}
    </Pressable>
  );
};

export default Surface;

const styles = StyleSheet.create({
  rim: { position: 'absolute', top: 0, left: 0, right: 0 },
});

export const surfaceStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});

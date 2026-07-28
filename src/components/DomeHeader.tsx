import { ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SPACE } from '../theme/tokens';
import { GRADIENT } from '../constants';

/**
 * A filled panel whose bottom edge bows outward into the page.
 *
 * The structural signature of the meditation reference kit, and the one device
 * from it that Bloomly had no equivalent of. Everything else in this app
 * divides a screen with a card edge or a gap; this divides it with a *curve*,
 * which is why a single one of these changes the character of a screen more
 * than any amount of card styling.
 *
 * ── Why an SVG path and not a big borderRadius ─────────────────────────────
 *
 * The obvious cheap version is a View with `borderBottomLeftRadius` and
 * `borderBottomRightRadius` set very large. That gives two corner arcs joined
 * by a straight run, and the join is visible as a flat spot in the middle of
 * the curve — the exact place the eye is looking. A single quadratic through a
 * centre control point is one continuous arc with no seam, and it costs one
 * `Path`.
 *
 * `depth` is how far the centre of the curve hangs below its edges. Values
 * under ~24 read as a rendering mistake rather than as a decision; the default
 * is tuned to be unmistakably intentional.
 */

interface DomeHeaderProps {
  /** Content laid over the panel — title, back button, a mark. */
  children?: ReactNode;
  /** Two-stop ramp. Defaults to the signature rose. */
  colors?: readonly string[];
  /** How far the curve's centre hangs below its sides, in points. */
  depth?: number;
  /** Panel height *excluding* the curve and the status-bar inset. */
  height?: number;
  /** Adds the top safe-area inset. On by default — this sits under the notch. */
  safeTop?: boolean;
}

const DomeHeader = ({
  children,
  colors = GRADIENT.heroBloom,
  depth = 44,
  height = 132,
  safeTop = true,
}: DomeHeaderProps) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  /**
   * A floor under the inset, not the raw inset.
   *
   * `insets.top` is 0 on the web preview and on any device without a notch, and
   * the panel's own `SPACE.sm` is not enough on its own — the first row of
   * content ends up welded to the top edge of the screen. Taking the larger of
   * the two means a notched phone still clears its hardware and everything else
   * still gets a margin.
   */
  const top = safeTop ? Math.max(insets.top, SPACE.xl) : 0;
  const body = height + top;
  const total = body + depth;

  return (
    <View style={[styles.wrap, { height: total }]} pointerEvents="box-none">
      <Svg width={width} height={total} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="dome" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors[0]} />
            <Stop offset="1" stopColor={colors[1] ?? colors[0]} />
          </LinearGradient>
        </Defs>
        {/*
          Down the left edge, across the bottom as ONE quadratic whose control
          point sits at 2x the depth (a quadratic reaches half its control
          offset at t=0.5, so 2x lands the curve's belly exactly at `depth`),
          then back up the right edge.
        */}
        <Path
          d={`M0 0 H${width} V${body} Q${width / 2} ${body + depth * 2} 0 ${body} Z`}
          fill="url(#dome)"
        />
      </Svg>

      <View style={[styles.content, { paddingTop: top + SPACE.sm }]} pointerEvents="box-none">
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  content: { flex: 1, paddingHorizontal: SPACE.gutter },
});

export default DomeHeader;

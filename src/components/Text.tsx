import { Text as RNText, TextProps as RNTextProps, StyleProp, TextStyle } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { TYPE, TABULAR, GLOW } from '../theme/tokens';

type Variant = keyof typeof TYPE;
type Tone = 'primary' | 'secondary' | 'tertiary' | 'accent' | 'onAccent' | 'inherit';

interface TextProps extends RNTextProps {
  variant?: Variant;
  tone?: Tone;
  /** Tabular figures — use for any number that animates or sits in a column. */
  tabular?: boolean;
  /**
   * The theme-tuned halo (see `GLOW`). **Opt-in, and rarely worth it.**
   *
   * This used to default on for `overline`, because at 12pt a semibold eyebrow
   * had no mass and faded into body copy. That was a real problem with a real
   * cause: the weight was being *synthesised* from a system face. Now that the
   * app bundles Poppins and an overline renders in an actual Bold cut, the
   * mass is in the glyph — and a text shadow on top of it stops reading as
   * presence and starts reading as a screen that is slightly out of focus,
   * which is exactly how it looked in the first screenshot after the swap.
   *
   * Kept for the one case it still earns: a label over a photo or a gradient,
   * where the background it sits on is not a flat known colour.
   */
  glow?: boolean;
  color?: string;
  style?: StyleProp<TextStyle>;
}

/**
 * Typed text primitive. Every string in the UI goes through this so the type
 * scale stays enforceable — screens pick a semantic variant rather than
 * hand-rolling fontSize/fontWeight, which is how scales rot.
 *
 * `allowFontScaling` stays on (RN default) so Dynamic Type works; the scale in
 * tokens is already softened via fontScale() to stay sane at large sizes.
 */
const Text = ({
  variant = 'body',
  tone = 'primary',
  tabular = false,
  glow,
  color,
  style,
  children,
  ...rest
}: TextProps) => {
  const { colors: c, isDark } = useTheme();

  const toneColor: Record<Tone, string | undefined> = {
    primary: c.text,
    secondary: c.textSecondary,
    tertiary: c.textTertiary,
    accent: c.text,
    onAccent: c.onAccent,
    inherit: undefined,
  };

  const lit = glow ?? false;

  return (
    <RNText
      style={[
        TYPE[variant],
        { color: color ?? toneColor[tone] },
        lit && (isDark ? GLOW.dark : GLOW.light),
        tabular && TABULAR,
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
};

export default Text;

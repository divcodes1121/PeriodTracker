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
   * The theme-tuned halo (see `GLOW`). **On by default for `overline`** — the
   * app's small headings are the one place the type scale runs out of room, so
   * they need the extra presence, and defaulting it here is what keeps all 38
   * of them consistent without 38 edits. Pass `glow={false}` to opt out.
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

  const lit = glow ?? variant === 'overline';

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

import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Icon, { IconName } from './Icon';
import { useTheme } from '../theme/useTheme';
import { RADIUS } from '../theme/tokens';
import { inkFor } from '../constants';

/**
 * A glyph in a soft tinted container.
 *
 * ── Why this is a component and not four inline `View`s ────────────────────
 *
 * It is the single most repeated element across every reference kit examined
 * for the revamp — a meditation app, two period trackers and a women's-health
 * dashboard all contain it, on every screen, and it is most of what makes
 * those layouts read as *designed* rather than assembled. It was already in
 * this codebase three times over (Row's icon tile, Home's action tiles,
 * TodaysCare's section marks), each with its own size, radius and tint maths,
 * which is why the same glyph looked subtly different depending on which
 * screen you found it on.
 *
 * ── The tint rule, which is the part that is easy to get wrong ─────────────
 *
 * In light mode the container is the hue at ~12% and the glyph is that hue's
 * **ink** — never its pastel, which at 12% behind a pastel glyph gives a
 * ~1.9:1 smudge. `contrast.test.ts` audits exactly this pairing.
 *
 * In dark mode the container drops the hue entirely and uses the theme's
 * neutral fill, while the glyph takes the **pastel**. This is not symmetry for
 * its own sake: a 12% wash of a warm hue over plum ink is mostly card and a
 * trace of hue, and a hue whose blue channel sits below its green resolves,
 * at that strength, to brown. The app already carries that scar — see
 * `NO_NIGHT_WASH` in constants, written after a gold-washed card rendered as
 * milk chocolate. So at night the hue lives in the glyph, at full luminance,
 * where it still reads unmistakably as itself.
 */

export type ChipSize = 'sm' | 'md' | 'lg';

/** Container box, glyph size, and corner radius per step. */
const SIZES: Record<ChipSize, { box: number; glyph: number; radius: number }> = {
  /** Inline with a list row. */
  sm: { box: 30, glyph: 15, radius: RADIUS.xs },
  /** The default — card headers, stat tiles. */
  md: { box: 40, glyph: 19, radius: RADIUS.sm },
  /** Quick actions and anything that is its own tap target. */
  lg: { box: 54, glyph: 24, radius: RADIUS.md },
};

interface IconChipProps {
  icon: IconName;
  /** A brand **pastel** (e.g. `BLOOM.rose.pastel`). Ink/dark handling is derived. */
  hue?: string;
  size?: ChipSize;
  /**
   * Draw as a circle rather than a rounded square. The references use circles
   * for navigation affordances (quick actions, avatars) and rounded squares
   * for content marks; keeping that split makes the two scannable apart.
   */
  round?: boolean;
  /** Fills the container with the hue and inverts the glyph to white. */
  solid?: boolean;
  style?: StyleProp<ViewStyle>;
}

const IconChip = ({ icon, hue, size = 'md', round = false, solid = false, style }: IconChipProps) => {
  const { colors: c, isDark } = useTheme();
  const s = SIZES[size];

  // No hue given: a neutral chip that still belongs to the theme.
  const ink = hue ? inkFor(hue) : c.textSecondary;
  const glyph = solid ? c.onAccent : isDark ? hue ?? c.textSecondary : ink;
  const bg = solid ? ink : isDark || !hue ? c.fill : `${hue}1F`;

  return (
    <View
      style={[
        styles.base,
        {
          width: s.box,
          height: s.box,
          borderRadius: round ? s.box / 2 : s.radius,
          backgroundColor: bg,
        },
        style,
      ]}
    >
      <Icon name={icon} size={s.glyph} color={glyph} />
    </View>
  );
};

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
});

export default IconChip;
export { SIZES as CHIP_SIZES };

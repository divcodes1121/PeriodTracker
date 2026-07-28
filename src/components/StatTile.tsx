import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Surface from './Surface';
import Text from './Text';
import IconChip from './IconChip';
import { IconName } from './Icon';
import { SPACE } from '../theme/tokens';

/**
 * One number, said once, with room around it.
 *
 * ── The proportion is the whole component ──────────────────────────────────
 *
 * Every reference kit leads with this shape, and they all use the same trick:
 * a very large value against a very small label, with nothing in between. Ref 2
 * runs roughly 48pt against 11pt. That gap is not decoration — it is what lets
 * the eye take the number without reading, which is the entire job of a stat.
 * A stat drawn at 20pt with an 16pt label beneath is just two lines of text,
 * and the app had several of those.
 *
 * So `value` is locked to a display face against an `overline` label, and
 * neither is overridable. A tile that needs a different size is not a tile.
 *
 * `title1` and not `display`, though: `display` is 46pt and belongs to the one
 * hero number on a screen. On a two-up secondary tile it produced a ~190pt box
 * whose own label sat below the fold, and a stat you have to scroll to is not a
 * stat. At 33pt against an 11pt label the ratio that does the work is intact.
 *
 * ── Label below the value, never above ─────────────────────────────────────
 *
 * The number is what you came for; the label only disambiguates it once you
 * have it. Putting the label first makes the eye read a word before it is
 * allowed the number, which measurably slows a glance-sized card down — and
 * this component exists to be glanced at.
 */

interface StatTileProps {
  /**
   * The number itself. **Keep it to a word** — "26", "Open", "85".
   *
   * A tile is roughly half the content width, so anything longer than about
   * six characters overflows at display size. Do not lean on
   * `adjustsFontSizeToFit` to rescue a long string: it is a no-op on RN-web,
   * so the text silently spills there while looking fine on device. Put the
   * unit in `caption` instead.
   */
  value: string;
  /** What the number is. Sentence case, no colon. */
  label: string;
  icon?: IconName;
  /** A brand pastel. Tints the chip; the value stays in text ink. */
  hue?: string;
  /** Optional supporting line under the label — a date, a delta. */
  caption?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

const StatTile = ({ value, label, icon, hue, caption, onPress, style }: StatTileProps) => (
  <Surface
    variant="card"
    onPress={onPress}
    accessibilityLabel={`${label}: ${value}`}
    style={[styles.card, style]}
  >
    {icon ? <IconChip icon={icon} hue={hue} size="sm" /> : null}
    <View style={icon ? styles.body : undefined}>
      {/*
        Tabular figures are not cosmetic here. Two tiles sit side by side on
        Home, and proportional digits make "26" and "7" set to visibly
        different widths, so the pair looks misaligned even though both are
        centred correctly.
      */}
      <Text variant="title1" tabular numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {/*
        `numberOfLines={1}` on both, and it is structural rather than cosmetic.
        Two tiles sit side by side and stretch to a shared height, so a label
        that wraps in one and not the other pushes that tile's caption a line
        down and the pair stops being symmetrical — which is exactly what
        "Fertile window" did next to "Cycle day". Locking each to one line means
        no future copy change can reintroduce it; the label just has to be
        short, which it should be anyway.
      */}
      <Text variant="overline" tone="secondary" style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      {caption ? (
        <Text variant="caption" tone="tertiary" style={styles.caption} numberOfLines={1}>
          {caption}
        </Text>
      ) : null}
    </View>
  </Surface>
);

const styles = StyleSheet.create({
  // flex-start, NOT space-between. Tiles sit in a row and stretch to a shared
  // height, so bottom-aligning their contents makes a tile *with* a caption
  // and one *without* put their numbers on different baselines — the pair
  // looks broken even though each tile is internally correct. Stacking from
  // the top means the values always line up and only the captions differ.
  card: { flex: 1, justifyContent: 'flex-start' },
  // SPACE.lg, not SPACE.h1. The larger step is the right *idea* — the chip and
  // the number are not a pair — but at h1 the tiles grew to ~190pt and pushed
  // their own labels below the fold. A stat you have to scroll to is not a stat.
  body: { marginTop: SPACE.lg },
  label: { marginTop: SPACE.xs },
  caption: { marginTop: SPACE.xxs },
});

export default StatTile;

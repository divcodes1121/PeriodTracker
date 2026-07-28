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
 * So `value` is locked to `TYPE.display` (Playfair, tabular) and `label` to
 * `overline`, and neither is overridable. A tile that needs a different size is
 * not a tile.
 *
 * ── Label below the value, never above ─────────────────────────────────────
 *
 * The number is what you came for; the label only disambiguates it once you
 * have it. Putting the label first makes the eye read a word before it is
 * allowed the number, which measurably slows a glance-sized card down — and
 * this component exists to be glanced at.
 */

interface StatTileProps {
  /** The number itself. Keep it short — "26", "5 days", "85". */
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
    {icon ? <IconChip icon={icon} hue={hue} size="md" /> : null}
    <View style={icon ? styles.body : undefined}>
      {/*
        Tabular figures are not cosmetic here. Two tiles sit side by side on
        Home, and proportional digits make "26" and "7" set to visibly
        different widths, so the pair looks misaligned even though both are
        centred correctly.
      */}
      <Text variant="display" tabular numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text variant="overline" tone="secondary" style={styles.label}>
        {label}
      </Text>
      {caption ? (
        <Text variant="caption" tone="tertiary" style={styles.caption}>
          {caption}
        </Text>
      ) : null}
    </View>
  </Surface>
);

const styles = StyleSheet.create({
  card: { flex: 1, justifyContent: 'space-between' },
  // The gap between the chip and the number is a full composition step: the
  // chip labels the tile, the number *is* the tile, and they are not a pair.
  body: { marginTop: SPACE.h1 },
  label: { marginTop: SPACE.xs },
  caption: { marginTop: SPACE.xxs },
});

export default StatTile;
